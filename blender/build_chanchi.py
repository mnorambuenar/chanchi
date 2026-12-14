"""Modela a Chanchi en Blender y lo exporta como GLB.

Uso:  blender --background --python build_chanchi.py -- salida.glb

Convención: las coordenadas se escriben en el sistema de three.js (Y arriba, +Z hacia el frente)
y se convierten a Blender (Z arriba, -Y hacia el frente). El exportador GLTF las devuelve a Y arriba.
Cada articulación es un Empty con el mismo nombre que usa la maqueta para animarla.
"""
import bpy, math, sys

OUT = sys.argv[sys.argv.index('--') + 1]

# ---------- utilidades de vectores (three.js: x, y arriba, z frente) ----------
def b(v): return (v[0], -v[2], v[1])
def add(a, c): return (a[0] + c[0], a[1] + c[1], a[2] + c[2])
def sub(a, c): return (a[0] - c[0], a[1] - c[1], a[2] - c[2])
def dot(a, c): return a[0] * c[0] + a[1] * c[1] + a[2] * c[2]
def cross(a, c): return (a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0])
def norm(a):
    l = math.sqrt(dot(a, a)) or 1.0
    return (a[0] / l, a[1] / l, a[2] / l)

def frame_of(n):
    """Base orientada como Object3D.lookAt: +z hacia la normal, x horizontal."""
    z = norm(n)
    x = norm(cross((0, 1, 0), z))
    y = cross(z, x)
    return (x, y, z)

def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return ((1, 0, 0), (0, c, s), (0, -s, c))   # columnas

def apply_m3(m, v):
    return (m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
            m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
            m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2])

# ---------- materiales (los nombres los reemplaza la maqueta por sus materiales) ----------
def srgb(h):
    c = [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1.0,)

COL = dict(skin=0xf2bda9, pink=0xe58a9c, pinkIn=0xd9768a, nostril=0x9c4a60, dark=0x241a1c, white=0xffffff,
           tank=0xf6f1e8, shorts=0x5f9d96, trim=0x3f8b83, cap=0xc96a4a, capDark=0xa9573a, shoe=0xf1ece2,
           sole=0x4f9c94, band=0xffffff, brow=0x6a3a26, mouth=0x6b2d33, tongue=0xe37a8b)
MATS = {}
for name, h in COL.items():
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = srgb(h)
    bsdf.inputs['Roughness'].default_value = .2 if name == 'dark' else .55
    MATS[name] = m

# ---------- limpiar escena ----------
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
COLL = bpy.context.scene.collection

# ---------- generadores de geometría ----------
def sphere(seg=48, rings=32, t0=0.0, t1=math.pi, sq=1.0):
    V, F, rows = [], [], []
    def pt(th, ph):
        x, y, z = math.sin(th) * math.cos(ph), math.cos(th), math.sin(th) * math.sin(ph)
        if sq != 1.0:
            x, y, z = [math.copysign(abs(c) ** sq, c) for c in (x, y, z)]
        return (x, y, z)
    for i in range(rings + 1):
        th = t0 + (t1 - t0) * i / rings
        if (i == 0 and t0 <= 1e-6) or (i == rings and t1 >= math.pi - 1e-6):
            V.append(pt(th, 0)); rows.append([len(V) - 1])
        else:
            row = []
            for j in range(seg):
                V.append(pt(th, 2 * math.pi * j / seg)); row.append(len(V) - 1)
            rows.append(row)
    for i in range(rings):
        a, c = rows[i], rows[i + 1]
        if len(a) == 1:
            for j in range(seg): F.append((a[0], c[(j + 1) % seg], c[j]))
        elif len(c) == 1:
            for j in range(seg): F.append((a[j], a[(j + 1) % seg], c[0]))
        else:
            for j in range(seg): F.append((a[j], a[(j + 1) % seg], c[(j + 1) % seg], c[j]))
    return V, [(0, 0, 0)] * len(V), F

def torus(R, r, useg=56, vseg=14, arc=2 * math.pi, axis='y'):
    V, C, F = [], [], []
    full = abs(arc - 2 * math.pi) < 1e-6
    n_u = useg if full else useg + 1
    for i in range(n_u):
        u = arc * i / useg
        if axis == 'y':
            ctr, out, up = (R * math.cos(u), 0, R * math.sin(u)), (math.cos(u), 0, math.sin(u)), (0, 1, 0)
        else:
            ctr, out, up = (R * math.cos(u), R * math.sin(u), 0), (math.cos(u), math.sin(u), 0), (0, 0, 1)
        for j in range(vseg):
            v = 2 * math.pi * j / vseg
            V.append(tuple(ctr[k] + r * (math.cos(v) * out[k] + math.sin(v) * up[k]) for k in range(3)))
            C.append(ctr)
    for i in range(n_u if full else n_u - 1):
        i2 = (i + 1) % n_u
        for j in range(vseg):
            j2 = (j + 1) % vseg
            F.append((i * vseg + j, i2 * vseg + j, i2 * vseg + j2, i * vseg + j2))
    return V, C, F

def tube(points, radius, ring=10, bino=(0, 0, 1)):
    V, C, F = [], [], []
    n = len(points)
    for i, p in enumerate(points):
        t = norm(sub(points[min(i + 1, n - 1)], points[max(i - 1, 0)]))
        nn = norm(cross(t, bino))
        for j in range(ring):
            v = 2 * math.pi * j / ring
            V.append(tuple(p[k] + radius * (math.cos(v) * nn[k] + math.sin(v) * bino[k]) for k in range(3)))
            C.append(p)
    for i in range(n - 1):
        for j in range(ring):
            j2 = (j + 1) % ring
            F.append((i * ring + j, (i + 1) * ring + j, (i + 1) * ring + j2, i * ring + j2))
    return V, C, F

# ---------- construcción ----------
EMPTIES, PIVOT = {}, {}

def emp(name, pos=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'
    e.empty_display_size = .15
    e.location = b(sub(pos, PIVOT[parent])) if parent else b(pos)
    COLL.objects.link(e)
    if parent:
        e.parent = EMPTIES[parent]
    EMPTIES[name] = e
    PIVOT[name] = pos
    return e

def part(name, geo, mat, parent, scale=(1, 1, 1), pre=None, m3=None, pos=(0, 0, 0), post=None):
    V, R, F = geo
    def tf(p):
        p = (p[0] * scale[0], p[1] * scale[1], p[2] * scale[2])
        if pre: p = pre(p)
        if m3: p = apply_m3(m3, p)
        p = add(p, pos)
        if post: p = post(p)
        return p
    W, WR = [tf(p) for p in V], [tf(p) for p in R]
    # orientar las caras hacia afuera
    F2 = []
    for f in F:
        pts = [W[i] for i in f]
        nrm = (0, 0, 0)
        for k in range(len(pts)):
            a, c = pts[k], pts[(k + 1) % len(pts)]
            nrm = add(nrm, cross(a, c))
        cen = tuple(sum(p[k] for p in pts) / len(pts) for k in range(3))
        rc = tuple(sum(WR[i][k] for i in f) / len(f) for k in range(3))
        out = sub(cen, rc)
        F2.append(tuple(reversed(f)) if dot(nrm, out) < 0 else f)
    pv = PIVOT[parent]
    loc = [b(sub(p, pv)) for p in W]
    me = bpy.data.meshes.new(name)
    me.from_pydata(loc, [], F2)
    me.update()
    try:
        me.shade_smooth()
    except Exception:
        for pl in me.polygons: pl.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    COLL.objects.link(ob)
    ob.parent = EMPTIES[parent]
    me.materials.append(MATS[mat])
    return ob

# --- cabeza
HR, HC = (1.22, 1.08, 1.12), .6
def on_head(ax, ay, out=0.0):
    x, y, z = HR[0] * math.cos(ay) * math.sin(ax), HR[1] * math.sin(ay), HR[2] * math.cos(ay) * math.cos(ax)
    n = norm((x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2))
    return (x + n[0] * out, y + HC + n[1] * out, z + n[2] * out), n

def cheeks(p):
    k = max(0.0, -(p[1] - HC) / HR[1])
    return (p[0] * (1 + .07 * k), p[1], p[2])

def pear(p):
    k = -(p[1] + 1) / 1.08
    belly = .05 * max(0.0, 1 - ((p[1] + 1) / 1.08) ** 2)
    return (p[0] * (1 + .07 * k), p[1], p[2] * (1 + .04 * k) + belly)

emp('Chanchi')
emp('Body', (0, 0, 0), 'Chanchi')
emp('Head', (0, 0, 0), 'Body')

# --- torso, ropa
part('torso', sphere(64, 40), 'skin', 'Body', scale=(1.04, 1.08, .96), pos=(0, -1, 0), post=pear)
part('tank', sphere(64, 34, .5, 2.0), 'tank', 'Body', scale=(1.04 * 1.02, 1.08 * 1.02, .96 * 1.02), pos=(0, -1, 0), post=pear)
part('shorts', sphere(64, 24, 1.9, 2.85), 'shorts', 'Body', scale=(1.04 * 1.035, 1.08 * 1.035, .96 * 1.035), pos=(0, -1, 0), post=pear)
part('neck_trim', torus(.5, .04), 'trim', 'Body', scale=(1.04, 1, .96), pos=(0, -.07, .02), post=pear)
part('waist_trim', torus(.98, .05, 72), 'trim', 'Body', scale=(1.04, 1, .96), pos=(0, -1.34, 0), post=pear)

# --- insignia en el pecho
badge_p = (-.42, -.55, .82)
badge_n = (badge_p[0] / 1.061 ** 2, (badge_p[1] + 1) / 1.102 ** 2, badge_p[2] / .979 ** 2)
fb = frame_of(badge_n)
part('badge', sphere(32, 20), 'trim', 'Body', scale=(.16, .16, .03), m3=fb, pos=badge_p, post=pear)
part('badge_dot', sphere(24, 16), 'pink', 'Body', scale=(.09, .09, .03), m3=fb, pos=add(badge_p, apply_m3(fb, (0, 0, .02))), post=pear)

# --- cola
emp('Tail', (0, -1.45, -.82), 'Body')
part('tail', torus(.14, .05, 24, 10, arc=1.6 * math.pi, axis='z'), 'pink', 'Tail', pos=(0, -1.45, -.82))

# --- piernas
for sx, nm in ((-1, 'LegL'), (1, 'LegR')):
    px, py, pz = sx * .42, -1.78, .02
    emp(nm, (px, py, pz), 'Body')
    part(nm + '_thigh', sphere(40, 28), 'skin', nm, scale=(.28, .46, .28), pos=(px, py - .34, pz))
    part(nm + '_shoe', sphere(40, 28), 'shoe', nm, scale=(.3 * 1.05, .3 * .66, .3 * 1.5), pos=(px, py - .66, pz + .14))
    part(nm + '_sole', sphere(40, 28), 'sole', nm, scale=(.31 * 1.06, .31 * .22, .31 * 1.52), pos=(px, py - .8, pz + .14))
    part(nm + '_lace', sphere(20, 14), 'sole', nm, scale=(.14, .05, .2), pos=(px, py - .53, pz + .3))

# --- brazos
for sx, nm in ((-1, 'ArmL'), (1, 'ArmR')):
    px, py, pz = sx * .95, -.42, .04
    fn, bn = nm.replace('Arm', 'Fore'), nm.replace('Arm', 'Bicep')
    ey = py - .5                                   # codo
    emp(nm, (px, py, pz), 'Body')
    emp(fn, (px, ey, pz), nm)                      # antebrazo: gira en el codo
    emp(bn, (px + sx * .1, py - .27, pz + .03), nm)  # bíceps: la app lo infla al flexionar
    # brazo superior (hombro algo más ancho, se afina hacia el codo)
    def arm_taper(p):
        t = min(1.0, max(0.0, (-(p[1] + 0.0) / .36 + 1) / 2))
        return (p[0] * (1.08 - .2 * t), p[1], p[2] * (1.08 - .2 * t))
    part(nm + '_arm', sphere(40, 28), 'skin', nm, scale=(.27, .37, .27), pre=arm_taper, pos=(px, py - .27, pz))
    part(nm + '_elbow', sphere(32, 22), 'skin', nm, scale=(.225, .225, .225), pos=(px, ey, pz))
    part(nm + '_bicep', sphere(32, 22), 'skin', bn, scale=(.2, .25, .2), pos=(px + sx * .1, py - .27, pz + .03))
    # antebrazo y mano
    part(nm + '_fore', sphere(40, 28), 'skin', fn, scale=(.235, .33, .235), pos=(px, ey - .28, pz))
    part(nm + '_band', torus(.255, .055, 40, 10), 'band', fn, pos=(px, ey - .46, pz))
    part(nm + '_hand', sphere(40, 28), 'skin', fn, scale=(.3, .3, .3), pos=(px, py - .92, pz))
    part(nm + '_thumb', sphere(24, 16), 'skin', fn, scale=(.1, .13, .1), pos=(px - sx * .2, py - .86, pz + .2))
    for i, dx in enumerate((-.12, 0, .12)):
        part(nm + '_finger%d' % i, sphere(16, 12), 'skin', fn, scale=(.075, .1, .075), pos=(px + dx, py - 1.12 + (.02 if i == 1 else 0), pz + .18))

# --- cabeza
part('head', sphere(72, 48), 'skin', 'Head', scale=HR, pos=(0, HC, 0), post=cheeks)

# orejas de cerdito
def taper(dy, dz=0.0):
    def f(p):
        y = p[1] + dy
        t = min(1.0, max(0.0, y / .85))
        return (p[0] * (1 - .62 * t ** 1.6), y, p[2] * (1 - .35 * t) + dz)
    return f
for sx, nm in ((-1, 'EarL'), (1, 'EarR')):
    pv, _ = on_head(sx * .8, .55, -.02)
    emp(nm, pv, 'Head')
    part(nm + '_outer', sphere(40, 28), 'pink', nm, scale=(.46, .43, .13), pre=taper(.42), pos=pv)
    part(nm + '_inner', sphere(32, 22), 'pinkIn', nm, scale=(.3, .34, .12), pre=taper(.4, .05), pos=pv)

# gorro
emp('Cap', (0, 0, 0), 'Head')
cap_c = (0, HC - .02, -.04)
part('cap_dome', sphere(64, 30, 0, 1.12), 'cap', 'Cap', scale=(HR[0] * 1.06, HR[1] * 1.2, HR[2] * 1.08),
     m3=rot_x(-.28), pos=cap_c)
part('cap_brim', sphere(48, 24), 'capDark', 'Cap', scale=(.62 * 1.3, .62 * .13, .62 * 1.05), m3=rot_x(.3), pos=(0, 1.3, 1.15))
part('cap_button', sphere(20, 14), 'capDark', 'Cap', scale=(.11, .11, .11), pos=(0, 1.92, -.25))

# parche del gorro
th = .7
lv = (0, math.cos(th) * HR[1] * 1.2, math.sin(th) * HR[2] * 1.08)
rx = rot_x(-.28)
cp = add(apply_m3(rx, lv), cap_c)
cn = apply_m3(rx, (0, math.cos(th) / (HR[1] * 1.2) ** 2, math.sin(th) / (HR[2] * 1.08) ** 2))
fc = frame_of(cn)
part('cap_patch', sphere(32, 20), 'tank', 'Cap', scale=(.17, .17, .03), m3=fc, pos=add(cp, apply_m3(fc, (0, 0, .005))))

# ojos y cejas
for sx, nm in ((-1, 'L'), (1, 'R')):
    p, n = on_head(sx * .5, .1, .02)
    fr = frame_of(n)
    emp('Eye' + nm, p, 'Head')
    part('eye' + nm, sphere(32, 22), 'dark', 'Eye' + nm, scale=(.135, .135 * 1.2, .135 * .6), m3=fr, pos=p)
    part('eye_hl1' + nm, sphere(16, 12), 'white', 'Eye' + nm, scale=(.045,) * 3, m3=fr, pos=add(p, apply_m3(fr, (.04, .07, .07))))
    part('eye_hl2' + nm, sphere(12, 10), 'white', 'Eye' + nm, scale=(.02,) * 3, m3=fr, pos=add(p, apply_m3(fr, (-.04, -.04, .075))))
    pb, nb = on_head(sx * .5, .36, .015)
    frb = frame_of(nb)
    emp('Brow' + nm, pb, 'Head')
    part('brow' + nm, sphere(20, 14), 'brow', 'Brow' + nm, scale=(.15, .036, .036), m3=frb, pos=pb)

# hocico
ps, ns = on_head(0, -.2, .04)
frs = frame_of(ns)
emp('Snout', ps, 'Head')
part('snout_disc', sphere(48, 32, sq=.6), 'pink', 'Snout', scale=(.4 * 1.12, .4 * .86, .15), m3=frs, pos=ps)
for sx in (-1, 1):
    part('nostril%d' % sx, sphere(20, 14), 'nostril', 'Snout', scale=(.07 * .75, .07 * 1.3, .07 * .35),
         m3=frs, pos=add(ps, apply_m3(frs, (sx * .15, -.01, .152))))

# bocas
pm, nm_ = on_head(0, -.66, .02)
frm = frame_of(nm_)
emp('MouthSmile', pm, 'Head')
pts = []
for i in range(17):
    t = i / 16
    pts.append((((1 - t) ** 2 * -.2 + t * t * .2), 2 * (1 - t) * t * -.16, 0))
part('mouth_smile', tube(pts, .024), 'mouth', 'MouthSmile', m3=frm, pos=pm)
po, no = on_head(0, -.64, .02)
fro = frame_of(no)
emp('MouthO', po, 'Head')
part('mouth_o', sphere(24, 16), 'mouth', 'MouthO', scale=(.075, .075 * 1.15, .075 * .5), m3=fro, pos=po)
emp('MouthBig', po, 'Head')
part('mouth_big', sphere(32, 20), 'mouth', 'MouthBig', scale=(.2, .2 * .8, .2 * .5), m3=fro, pos=add(po, apply_m3(fro, (0, -.02, 0))))
part('tongue', sphere(24, 16), 'tongue', 'MouthBig', scale=(.11, .11 * .55, .11 * .4), m3=fro, pos=add(po, apply_m3(fro, (0, -.07, .04))))

# ---------- exportar ----------
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_materials='EXPORT', export_cameras=False, export_lights=False)
print('EXPORTADO', OUT)
