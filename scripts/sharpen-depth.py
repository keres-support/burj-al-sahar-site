# Turns soft depth edges into clean steps, so near things separate from far ones without smearing.
# Use: python3 sharpen-depth.py <folder with raw maps> <folder to write to> name name ...
import cv2, numpy as np, sys
src, dst, names = sys.argv[1], sys.argv[2], sys.argv[3:]
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
for n in names:
    d = cv2.imread(f'{src}/{n}-depth.png', 0).astype(np.float32) / 255
    if n == 'kitchen':  # pendant cords hang at the same depth as their lamps
        for x in (880, 969, 1047):
            g = float(np.median(d[237:249, x-6:x+6])); cv2.line(d, (x, 40), (x, 230), g, 5)
    P2 = lambda q: [np.array(q, np.int32)]
    def melt(q, grow=5):  # gives a see-through object the depth of whatever is around it
        global d; m = np.zeros(d.shape, np.uint8); cv2.fillPoly(m, P2(q), 255); m = cv2.dilate(m, el(grow)); d = cv2.inpaint((d * 255).astype(np.uint8), m, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255; b = cv2.GaussianBlur(m, (0, 0), 3) / 255.; d = (cv2.GaussianBlur(d, (0, 0), 8) * b + d * (1 - b)).astype(np.float32)
    if n == 'a-living':  # cords of the lantern cluster
        for x, t, y in ((271, 58, 186), (315, 41, 208), (309, 77, 232), (325, 81, 240), (342, 64, 190), (374, 81, 215)): cv2.line(d, (x, t), (x, y), .43, 4)
    def level(q, at):  # brings everything in an outline forward to at least this depth; at may run from left to right
        global d; m = np.zeros(d.shape, np.uint8); cv2.fillPoly(m, P2(q), 255); xs = [v[0] for v in q]; a, b = at if isinstance(at, tuple) else (at, at)
        ramp = np.interp(np.arange(d.shape[1]), [min(xs), max(xs)], [a, b]).astype(np.float32)[None]; d = np.where(m > 0, np.maximum(d, ramp), d).astype(np.float32)
    if n == 'b-living': melt([(640, 0), (872, 0), (914, 98), (908, 186), (760, 218), (600, 176), (598, 78)], 9)
    if n == 'd-living': level([(570, 258), (830, 272), (830, 442), (570, 442)], .19)  # the glass and what is outside move together
    if n == 'd-library': level([(236, 128), (424, 128), (424, 372), (236, 430)], .2); level([(640, 152), (892, 176), (892, 352), (640, 352)], .17); level([(640, 345), (684, 349), (1284, 334), (1284, 545), (950, 549), (684, 579)], (.67, .42))
    if n == 'd-living': melt([(738, 38), (886, 38), (888, 130), (850, 215), (812, 262), (785, 215), (742, 135)], 13)
    if n == 'd-library': melt([(868, 215), (1008, 215), (1008, 300), (985, 345), (868, 345)], 11)
    d = cv2.resize(d, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    for r in (17, 13, 9):
        hi, lo = cv2.dilate(d, el(r)), cv2.erode(d, el(r)); jump = hi - lo > .07
        d = np.where(jump, np.where(d > lo + (hi - lo) * .34, hi, lo), d).astype(np.float32)
    u = lambda a: np.clip(a * 255 + .5, 0, 255).astype(np.uint8)
    d = cv2.medianBlur(u(d), 11).astype(np.float32) / 255                       # smooth outlines
    big, small = cv2.dilate(d, el(11)), cv2.erode(d, el(11))
    d = np.where(big - small > .06, cv2.dilate(d, el(9)), d).astype(np.float32) # keep each object's soft rim with the object
    d = cv2.bilateralFilter(d, 9, .03, 5)
    d = np.where(d > .5, .5 + (d - .5) * .4, d).astype(np.float32)             # nearest things move a little less
    if n == 'hero':     # the tower's true outline, known from the 3D model (1600 x 900 space)
        k = 2720 / 1600; P = lambda q: np.round(np.array(q) * k).astype(np.int32); x0, x1, y0, y1 = [int(round(v * k)) for v in (722, 980, 80, 500)]
        t = np.linspace(0, 1, x1 - x0, dtype=np.float32)[None]; L = d[y0:y1, x0-30:x0-8].mean(1, keepdims=True); R = d[y0:y1, x1+8:x1+30].mean(1, keepdims=True); d[y0:y1, x0:x1] = L * (1 - t) + R * t
        for poly in ([(737, 92), (828, 92), (828, 106), (841, 109), (841, 502), (821, 502), (743, 502), (743, 140)], [(836, 116), (840, 113), (953, 113), (958, 118), (958, 502), (836, 502)]): cv2.fillPoly(d, [P(poly)], .37, cv2.LINE_8)
    if n == 'lounge':   # the chandelier's globes as clean circles (1800-wide space)
        k = 3120 / 1800; m = np.zeros(d.shape, np.uint8); cv2.fillPoly(m, [np.round(np.array([(778, 78), (1035, 78), (1035, 165), (985, 215), (940, 285), (830, 285), (790, 205)]) * k).astype(np.int32)], 255); d = cv2.inpaint(u(d), m, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255; d = cv2.GaussianBlur(d, (0, 0), 6) * (cv2.GaussianBlur(m, (0, 0), 6) / 255.) + d * (1 - cv2.GaussianBlur(m, (0, 0), 6) / 255.); d = d.astype(np.float32)
        for x, y, r in ((860, 114, 25), (927, 102, 29), (981, 120, 31), (830, 150, 32), (894, 141, 27), (850, 188, 27), (905, 194, 33), (950, 168, 29), (874, 234, 32)): cv2.circle(d, (round(x * k), round(y * k)), round(r * k), .46, -1)
    d = d * {'a-living': .8, 'a-bedroom': .7, 'b-living': .85, 'b-bedroom': .8, 'd-living': .72, 'd-library': .62, 'p-salon': .85, 'p-terrace': .6}.get(n, 1)  # thin or see-through edges look best with less movement
    cv2.imwrite(f'{dst}/{n}-depth.png', u(d), [cv2.IMWRITE_PNG_COMPRESSION, 9]); print(n, d.shape)
