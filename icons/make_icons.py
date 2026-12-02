# Генерация иконок PWA из foreground-иконки Android.
# Фон берётся из ic_launcher_bg = #121212.
# apple-touch-icon не поддерживает прозрачность, поэтому фон всегда заливаем.
from PIL import Image, ImageChops
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "_fg.png")
BG = (18, 18, 18)  # #121212


def trim(img: Image.Image) -> Image.Image:
    """Обрезать прозрачные поля, чтобы фигура занимала всю площадь."""
    if img.mode != "RGBA":
        return img
    alpha = img.getchannel("A")
    box = alpha.getbbox()
    return img.crop(box) if box else img


def make(size: int, scale: float, out: str) -> None:
    """Собрать иконку size x size: фон BG + фигура, вписанная с коэффициентом scale."""
    canvas = Image.new("RGB", (size, size), BG)
    fg = trim(Image.open(SRC).convert("RGBA"))
    fw, fh = fg.size
    # Фигура должна вписаться в size*scale.
    target = int(size * scale)
    ratio = min(target / fw, target / fh)
    nw, nh = max(1, int(fw * ratio)), max(1, int(fh * ratio))
    fg = fg.resize((nw, nh), Image.LANCZOS)
    canvas.paste(fg, ((size - nw) // 2, (size - nh) // 2), fg)
    canvas.save(os.path.join(HERE, out), "PNG")
    print(out, size, "scale", scale)


# 180 — apple-touch-icon для iOS (домашний экран).
make(180, 0.86, "apple-touch-icon.png")
# Обычные размеры для manifest.
make(192, 0.86, "icon-192.png")
make(512, 0.86, "icon-512.png")
# Maskable: iOS/Android вырезают маску, фигура должна быть в центре 80%.
make(512, 0.62, "maskable-512.png")
# 167 — iPad home screen.
make(167, 0.86, "icon-167.png")
print("готово")
