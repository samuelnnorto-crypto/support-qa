"""Bundle the HTML, CSS, local fonts and application code into index.html."""

import argparse
import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FONTS = [
    ("DM", "dm-sans", "100 1000"),
    ("News", "newsreader", "200 800"),
    ("Mono", "ibm-plex-mono", "400"),
]
SOURCES = ["cases.js", "app.js"]


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def font_face(family, filename, weight):
    license_text = (
        read("licenses/" + filename + ".txt").replace("*/", "* /").replace("</", "< /")
    )
    encoded = base64.b64encode(
        (ROOT / "assets" / (filename + ".woff2")).read_bytes()
    ).decode("ascii")
    return (
        f"/* {license_text} */\n"
        f"@font-face{{font-family:{family};font-style:normal;font-display:swap;"
        f'font-weight:{weight};src:url(data:font/woff2;base64,{encoded}) format("woff2")}}'
    )


def render():
    fonts = "\n".join(font_face(*f) for f in FONTS)
    scripts = [read("src/" + n) for n in SOURCES]

    script = "\n".join(scripts)
    if "</script" in script.lower():
        raise ValueError("Unexpected closing script tag in JavaScript")
    style = fonts + "\n" + read("src/styles.css")
    return (
        read("src/page.html")
        .replace("<!-- STYLES -->", "<style>\n" + style + "</style>")
        .replace("<!-- APPLICATION -->", "<script>\n" + script + "\n</script>")
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Compare index.html to the source without overwriting it.",
    )
    args = parser.parse_args()
    result = render().encode("utf-8")
    page = ROOT / "index.html"
    if args.check:
        if not page.is_file() or page.read_bytes() != result:
            raise SystemExit("Rebuild index.html with python build.py")
        print("index.html matches the source.")
    else:
        page.write_bytes(result)
        print("Wrote index.html (%d bytes)." % len(result))


if __name__ == "__main__":
    main()
