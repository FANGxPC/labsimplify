"""Create the explicitly fictional, text and scan report fixtures for LabSimplify."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "demo"
OUTPUT.mkdir(parents=True, exist_ok=True)

VISITS = [
    {
        "date": "2026-04-12",
        "filename": "lab-report-visit-1.pdf",
        "rows": [
            ("Creatinine", "1.4", "mg/dL", "0.7", "1.3", "H"),
            ("eGFR", "92", "mL/min/1.73m2", "60", "120"),
            ("ALT", "56", "U/L", "7", "45", "H"),
            ("Glucose", "92", "mg/dL", "70", "99"),
            ("Hemoglobin", "13.5", "g/dL", "12.0", "16.0"),
            ("Hemoglobin A1C", "5.5", "%", "4.0", "5.6"),
            ("WBC", "7.2", "K/uL", "4.0", "11.0"),
            ("Platelets", "248", "K/uL", "150", "400"),
            ("Total Cholesterol", "184", "mg/dL", "140", "220"),
            ("HDL Cholesterol", "52", "mg/dL", "40", "70"),
            ("LDL Cholesterol", "110", "mg/dL", "60", "140"),
        ],
    },
    {
        "date": "2026-06-07",
        "filename": "lab-report-visit-2-scan.pdf",
        "rows": [
            ("Creatinine", "1.3", "mg/dL", "0.7", "1.3"),
            ("eGFR", "91", "mL/min/1.73m2", "60", "120"),
            ("ALT", "49", "U/L", "7", "45", "H"),
            ("Glucose", "104", "mg/dL", "70", "99", "H"),
            ("Hemoglobin", "13.4", "g/dL", "12.0", "16.0"),
            ("Hemoglobin A1C", "5.7", "%", "4.0", "5.6", "H"),
            ("WBC", "7.4", "K/uL", "4.0", "11.0"),
            ("Platelets", "251", "K/uL", "150", "400"),
            ("Total Cholesterol", "181", "mg/dL", "140", "220"),
            ("HDL Cholesterol", "54", "mg/dL", "40", "70"),
            ("LDL Cholesterol", "105", "mg/dL", "60", "140"),
        ],
    },
]


def draw_vector_report(path: Path, visit: dict) -> None:
    page_width, page_height = letter
    page = canvas.Canvas(str(path), pagesize=letter)
    page.setTitle("Fictional LabSimplify Sample Report")
    page.setAuthor("LabSimplify demo fixture")
    page.setFillColorRGB(0.96, 0.97, 0.94)
    page.rect(0, 0, page_width, page_height, fill=1, stroke=0)

    page.setFillColorRGB(0.14, 0.39, 0.34)
    page.roundRect(44, page_height - 79, 31, 31, 5, fill=1, stroke=0)
    page.setFillColorRGB(1, 1, 1)
    page.setFont("Helvetica-Bold", 15)
    page.drawCentredString(59.5, page_height - 69, "N")

    page.setFillColorRGB(0.1, 0.2, 0.19)
    page.setFont("Helvetica-Bold", 18)
    page.drawString(88, page_height - 61, "Northstar Teaching Lab")
    page.setFillColorRGB(0.45, 0.53, 0.49)
    page.setFont("Helvetica", 9)
    page.drawString(88, page_height - 76, "Lab name: Northstar Teaching Lab")

    page.setFillColorRGB(0.62, 0.39, 0.16)
    page.roundRect(44, page_height - 127, page_width - 88, 25, 5, fill=1, stroke=0)
    page.setFillColorRGB(1, 1, 1)
    page.setFont("Helvetica-Bold", 9)
    page.drawCentredString(page_width / 2, page_height - 118, "FICTIONAL DEMONSTRATION · NOT A MEDICAL RECORD")

    page.setFillColorRGB(0.1, 0.2, 0.19)
    page.setFont("Helvetica-Bold", 21)
    page.drawString(44, page_height - 175, "Blood panel")
    page.setFillColorRGB(0.42, 0.51, 0.47)
    page.setFont("Helvetica", 10)
    page.drawString(44, page_height - 195, f"Report date: {visit['date']}")
    page.drawString(44, page_height - 211, "Record: FICTIONAL SAMPLE  ·  Sample type: demonstration only")

    x = 52
    y = page_height - 260
    page.setFillColorRGB(0.91, 0.94, 0.91)
    page.roundRect(38, y - 13, page_width - 76, 29, 4, fill=1, stroke=0)
    page.setFillColorRGB(0.33, 0.44, 0.4)
    page.setFont("Helvetica-Bold", 9)
    page.drawString(x, y, "TEST")
    page.drawString(227, y, "RESULT")
    page.drawString(333, y, "UNIT")
    page.drawString(423, y, "REFERENCE INTERVAL")
    page.drawString(554, y, "FLAG")

    y -= 46
    row_step = min(43, int(320 / max(len(visit["rows"]) - 1, 1)))
    for row in visit["rows"]:
        name, value, unit, low, high, *flags = row
        flag = flags[0] if flags else ""
        page.setFillColorRGB(0.12, 0.22, 0.2)
        page.setFont("Helvetica", 11)
        page.drawString(x, y, name)
        page.drawString(227, y, value)
        page.drawString(333, y, unit)
        page.drawString(423, y, f"{low} - {high}")
        if flag:
            page.drawString(554, y, flag)
        page.setFillColorRGB(0.87, 0.9, 0.87)
        page.setLineWidth(0.5)
        page.line(44, y - 15, page_width - 44, y - 15)
        y -= row_step

    page.setFillColorRGB(0.37, 0.48, 0.43)
    page.setFont("Helvetica", 9)
    page.drawString(44, 130, "Every test name, value, unit, interval, and flag on this page is invented.")
    page.drawString(44, 115, "The intervals are fabricated for interface demonstration and are not recommended thresholds.")
    page.drawString(44, 100, "A report interval belongs to this fictional example only.")
    page.setFillColorRGB(0.64, 0.42, 0.22)
    page.setFont("Helvetica-Bold", 11)
    page.drawRightString(page_width - 44, 52, "SYNTHETIC DEMO DATA")
    page.showPage()
    page.save()


def draw_scan_image(path: Path, visit: dict) -> None:
    width, height = 1600, 2200
    image = Image.new("RGB", (width, height), "#f9faf6")
    draw = ImageDraw.Draw(image)
    regular_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    bold_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    regular = ImageFont.truetype(regular_path, 30)
    small = ImageFont.truetype(regular_path, 24)
    title = ImageFont.truetype(bold_path, 48)
    banner = ImageFont.truetype(bold_path, 26)
    row_font = ImageFont.truetype(regular_path, 30)

    draw.rounded_rectangle((90, 92, 1510, 220), radius=18, fill="#eef3ed", outline="#c6d5ca", width=3)
    draw.text((130, 112), "Northstar Teaching Lab", font=title, fill="#19312f")
    draw.text((130, 174), "Lab name: Northstar Teaching Lab", font=small, fill="#60736b")
    draw.rounded_rectangle((90, 270, 1510, 340), radius=10, fill="#a66f38")
    draw.text((800, 305), "FICTIONAL DEMONSTRATION  ·  NOT A MEDICAL RECORD", font=banner, fill="white", anchor="mm")
    draw.text((90, 408), "Blood panel", font=title, fill="#19312f")
    draw.text((90, 490), f"Report date: {visit['date']}", font=regular, fill="#526a62")
    draw.text((90, 548), "Record: FICTIONAL SAMPLE  ·  Sample type: demonstration only", font=small, fill="#73827b")

    table_top = 665
    draw.rounded_rectangle((78, table_top - 43, 1520, table_top + 36), radius=7, fill="#e6ece5")
    draw.text((110, table_top - 4), "TEST", font=small, fill="#516a60")
    draw.text((720, table_top - 4), "RESULT", font=small, fill="#516a60")
    draw.text((930, table_top - 4), "UNIT", font=small, fill="#516a60")
    draw.text((1100, table_top - 4), "REFERENCE INTERVAL", font=small, fill="#516a60")
    draw.text((1430, table_top - 4), "FLAG", font=small, fill="#516a60")

    y = table_top + 102
    row_step = min(134, int(800 / max(len(visit["rows"]), 4)))
    for row in visit["rows"]:
        name, value, unit, low, high, *flags = row
        flag = flags[0] if flags else ""
        line = f"{name}      {value} {unit}      Reference interval: {low} - {high}" + (f" {flag}" if flag else "")
        draw.text((108, y), line, font=row_font, fill="#263b37")
        draw.line((100, y + 58, 1500, y + 58), fill="#dce3dc", width=2)
        y += row_step

    draw.rounded_rectangle((90, 1715, 1510, 1940), radius=15, fill="#f3eee5", outline="#e4d4bc", width=2)
    draw.text((128, 1750), "FICTIONAL DEMO DATA", font=banner, fill="#895e32")
    draw.text((128, 1810), "Every test name, value, unit, interval, and flag on this page is invented.", font=small, fill="#705d43")
    draw.text((128, 1855), "Intervals are for interface demonstration, not recommended thresholds.", font=small, fill="#705d43")

    # The scanned visit is intentionally raster-only so the local OCR path is demonstrable.
    png_path = path.with_suffix(".png")
    image.save(png_path, format="PNG", optimize=True)
    page = canvas.Canvas(str(path), pagesize=letter)
    page.setTitle("Fictional scanned LabSimplify sample report")
    page.setAuthor("LabSimplify demo fixture")
    page.drawImage(ImageReader(str(png_path)), 0, 0, width=letter[0], height=letter[1], preserveAspectRatio=False)
    page.showPage()
    page.save()
    png_path.unlink()


def main() -> None:
    draw_vector_report(OUTPUT / VISITS[0]["filename"], VISITS[0])
    draw_scan_image(OUTPUT / VISITS[1]["filename"], VISITS[1])


if __name__ == "__main__":
    main()
