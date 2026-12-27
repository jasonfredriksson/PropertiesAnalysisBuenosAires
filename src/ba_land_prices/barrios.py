"""Official CABA barrio names and map aliases.

The land pipeline keeps published barrio labels. The map uses the 48 official
polygons, so a few published labels are mapped onto those polygons.
"""

from __future__ import annotations

OFFICIAL_BARRIOS = [
    "AGRONOMIA",
    "ALMAGRO",
    "BALVANERA",
    "BARRACAS",
    "BELGRANO",
    "BOCA",
    "BOEDO",
    "CABALLITO",
    "CHACARITA",
    "COGHLAN",
    "COLEGIALES",
    "CONSTITUCION",
    "FLORES",
    "FLORESTA",
    "LINIERS",
    "MATADEROS",
    "MONSERRAT",
    "MONTE CASTRO",
    "NUEVA POMPEYA",
    "NUÑEZ",
    "PALERMO",
    "PARQUE AVELLANEDA",
    "PARQUE CHACABUCO",
    "PARQUE CHAS",
    "PARQUE PATRICIOS",
    "PATERNAL",
    "PUERTO MADERO",
    "RECOLETA",
    "RETIRO",
    "SAAVEDRA",
    "SAN CRISTOBAL",
    "SAN NICOLAS",
    "SAN TELMO",
    "VELEZ SARSFIELD",
    "VERSALLES",
    "VILLA CRESPO",
    "VILLA DEL PARQUE",
    "VILLA DEVOTO",
    "VILLA GRAL. MITRE",
    "VILLA LUGANO",
    "VILLA LURO",
    "VILLA ORTUZAR",
    "VILLA PUEYRREDON",
    "VILLA REAL",
    "VILLA RIACHUELO",
    "VILLA SANTA RITA",
    "VILLA SOLDATI",
    "VILLA URQUIZA",
]

# Map labels used by the official land files or IDECBA onto the 48 polygons.
MAP_ALIASES = {
    "NUNEZ": "NUÑEZ",
    "NUÂ”ŒÃ¦EZ": "NUÑEZ",
    "NU├ÆEZ": "NUÑEZ",
    "POMPEYA": "NUEVA POMPEYA",
    "VERSAILLES": "VERSALLES",
    "MONTSERRAT": "MONSERRAT",
    "VILLA GENERAL MITRE": "VILLA GRAL. MITRE",
    "LA PATERNAL": "PATERNAL",
    "BARRACAS ESTE": "BARRACAS",
    "BARRACAS OESTE": "BARRACAS",
    "FLORES NORTE": "FLORES",
    "FLORES SUR": "FLORES",
    "VILLA DEVOTO NORTE": "VILLA DEVOTO",
    "VILLA DEVOTO SUR": "VILLA DEVOTO",
    "AGRONOMÍA": "AGRONOMIA",
    "CONSTITUCIÓN": "CONSTITUCION",
    "SAN CRISTÓBAL": "SAN CRISTOBAL",
    "SAN NICOLÁS": "SAN NICOLAS",
    "VÉLEZ SARSFIELD": "VELEZ SARSFIELD",
    "VILLA ORTÚZAR": "VILLA ORTUZAR",
    "VILLA PUYRREDON": "VILLA PUEYRREDON",
    "VILLA PUYRREDÓN": "VILLA PUEYRREDON",
    "BOCA": "BOCA",
    "LA BOCA": "BOCA",
}

DISPLAY_NAMES = {
    "AGRONOMIA": "Agronomía",
    "CONSTITUCION": "Constitución",
    "MONSERRAT": "Monserrat",
    "NUÑEZ": "Núñez",
    "PATERNAL": "La Paternal",
    "SAN CRISTOBAL": "San Cristóbal",
    "SAN NICOLAS": "San Nicolás",
    "VELEZ SARSFIELD": "Vélez Sarsfield",
    "VILLA GRAL. MITRE": "Villa Gral. Mitre",
    "VILLA ORTUZAR": "Villa Ortúzar",
}


def map_barrio(name: str | None) -> str | None:
    if name is None:
        return None
    text = str(name).strip().upper()
    if not text:
        return None
    mapped = MAP_ALIASES.get(text, text)
    if mapped in OFFICIAL_BARRIOS:
        return mapped
    return None


def display_name(barrio: str) -> str:
    if barrio in DISPLAY_NAMES:
        return DISPLAY_NAMES[barrio]
    return barrio.title().replace("Gral.", "Gral.")
