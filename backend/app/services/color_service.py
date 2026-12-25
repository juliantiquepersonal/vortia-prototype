"""Agrupa los colores exactos (#rrggbb) en familias fáciles de filtrar."""

from colorsys import rgb_to_hls


def color_family(hex_color: str) -> str:
    red, green, blue = (int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5))
    hue, light, saturation = rgb_to_hls(red, green, blue)
    hue *= 360

    if light < 0.27 and saturation < 0.3:
        return "Negro"
    if saturation < 0.15 or light > 0.9:
        return "Blanco" if light > 0.78 else "Gris"
    if hue < 15 or hue >= 345:
        return "Rojo"
    if hue < 45:
        return "Marrón" if light < 0.45 else "Naranja"
    if hue < 70:
        return "Amarillo"
    if hue < 190:
        return "Verde"
    if hue < 250:
        return "Azul"
    return "Morado" if hue < 320 else "Rosado"
