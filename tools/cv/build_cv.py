"""
Builds the CV as PDF in every language the portfolio supports.

Content comes from two places so the CV and the website never drift apart:
  * public/assets/i18n/<lang>.json  – experience bullets, project texts, skills…
  * CV_TEXT below                   – CV-only texts (section titles, profile summary)

Output: public/assets/cv/Mehdi_Bey_CV_<LANG>.pdf

Usage (from the repository root):
    python tools/cv/build_cv.py            # all languages
    python tools/cv/build_cv.py de en      # only some

Needs Google Chrome or Microsoft Edge installed (used headless to print the PDF).
"""

from __future__ import annotations

import base64
import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
I18N = ROOT / "public" / "assets" / "i18n"
OUT = ROOT / "public" / "assets" / "cv"
PHOTO = ROOT / "public" / "assets" / "img" / "photo.jpg"

LANGS = ["en", "de", "fr", "es", "tr", "ar"]

PERSON = {
    "name": "Mehdi Bey",
    "email": "mahdibeyy@gmail.com",
    "phone": "+49 177 1696478",
    "portfolio_url": "https://mahdibey-portfolio.vercel.app",
    "github": "github.com/Mahdi945",
    "github_url": "https://github.com/Mahdi945",
    "linkedin": "linkedin.com/in/mahdi-bey45",
    "linkedin_url": "https://www.linkedin.com/in/mahdi-bey45/",
}

MONTHS = {
    "en": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    "de": ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
    "fr": ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    "es": ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
    "tr": ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
    "ar": ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان", "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
}

CV_TEXT = {
    "en": {
        "title": "Full-Stack Developer · Data Science Master's Student",
        "portfolio": "My Portfolio",
        "profile_h": "Profile",
        "profile": "Data Science master's student with a bachelor's degree in Information Technology and hands-on experience in full-stack development (Angular, NestJS/Node.js, SQL/NoSQL) and in delivering ERP systems. I work in a structured, analytical and reliable way and I'm highly motivated to apply my skills in practice. Currently a working student in development, data & AI at Trasenix and open to freelance opportunities and projects.",
        "experience_h": "Work Experience",
        "education_h": "Education",
        "projects_h": "Projects",
        "certs_h": "Certificates",
        "skills_h": "Technical Skills",
        "soft_h": "Personal Skills",
        "languages_h": "Languages",
        "interests_h": "Interests",
        "present": "Present",
        "location": "Köthen (Anhalt), Germany",
    },
    "de": {
        "title": "Full-Stack-Entwickler · Masterstudent Data Science",
        "portfolio": "Mein Portfolio",
        "profile_h": "Profil",
        "profile": "Masterstudent der Data Science mit Bachelor in Informationstechnologie und praktischer Erfahrung in der Full-Stack-Entwicklung (Angular, NestJS/Node.js, SQL/NoSQL) sowie in der Umsetzung von ERP-Systemen. Ich arbeite strukturiert, analytisch und zuverlässig und bin hoch motiviert, meine Fähigkeiten praktisch einzusetzen. Derzeit Werkstudent für Entwicklung, Daten & KI bei Trasenix und offen für Freelance-Aufträge und Projekte.",
        "experience_h": "Berufserfahrung",
        "education_h": "Studium",
        "projects_h": "Projekte",
        "certs_h": "Zertifikate",
        "skills_h": "Programmierkenntnisse",
        "soft_h": "Persönliche Kompetenzen",
        "languages_h": "Sprachen",
        "interests_h": "Hobbys & Interessen",
        "present": "heute",
        "location": "Köthen (Anhalt), Deutschland",
    },
    "fr": {
        "title": "Développeur Full-Stack · Étudiant en master Data Science",
        "portfolio": "Mon portfolio",
        "profile_h": "Profil",
        "profile": "Étudiant en master Data Science, titulaire d'une licence en Technologies de l'Information, avec une expérience pratique du développement full-stack (Angular, NestJS/Node.js, SQL/NoSQL) et de la réalisation de systèmes ERP. Je travaille de manière structurée, analytique et fiable, et je suis très motivé à mettre mes compétences en pratique. Actuellement Werkstudent en développement, données & IA chez Trasenix et ouvert aux missions freelance et aux projets.",
        "experience_h": "Expérience professionnelle",
        "education_h": "Formation",
        "projects_h": "Projets",
        "certs_h": "Certificats",
        "skills_h": "Compétences techniques",
        "soft_h": "Compétences personnelles",
        "languages_h": "Langues",
        "interests_h": "Centres d'intérêt",
        "present": "aujourd'hui",
        "location": "Köthen (Anhalt), Allemagne",
    },
    "es": {
        "title": "Desarrollador Full-Stack · Estudiante de máster en Data Science",
        "portfolio": "Mi portafolio",
        "profile_h": "Perfil",
        "profile": "Estudiante del máster en Data Science con licenciatura en Tecnologías de la Información y experiencia práctica en desarrollo full-stack (Angular, NestJS/Node.js, SQL/NoSQL) y en la implantación de sistemas ERP. Trabajo de forma estructurada, analítica y fiable, y estoy muy motivado para aplicar mis conocimientos en la práctica. Actualmente Werkstudent en desarrollo, datos e IA en Trasenix y abierto a proyectos freelance.",
        "experience_h": "Experiencia profesional",
        "education_h": "Formación",
        "projects_h": "Proyectos",
        "certs_h": "Certificados",
        "skills_h": "Conocimientos técnicos",
        "soft_h": "Competencias personales",
        "languages_h": "Idiomas",
        "interests_h": "Intereses",
        "present": "actualidad",
        "location": "Köthen (Anhalt), Alemania",
    },
    "tr": {
        "title": "Full-Stack Geliştirici · Veri Bilimi Yüksek Lisans Öğrencisi",
        "portfolio": "Portfolyom",
        "profile_h": "Profil",
        "profile": "Bilgi Teknolojileri lisans derecesine sahip, full-stack geliştirme (Angular, NestJS/Node.js, SQL/NoSQL) ve ERP sistemlerinin hayata geçirilmesinde pratik deneyimi olan bir Veri Bilimi yüksek lisans öğrencisiyim. Yapılandırılmış, analitik ve güvenilir çalışırım; becerilerimi pratikte kullanmak için yüksek motivasyona sahibim. Şu anda Trasenix'te geliştirme, veri ve yapay zekâ alanında çalışan öğrenciyim; freelance işlere ve projelere açığım.",
        "experience_h": "İş Deneyimi",
        "education_h": "Eğitim",
        "projects_h": "Projeler",
        "certs_h": "Sertifikalar",
        "skills_h": "Teknik Beceriler",
        "soft_h": "Kişisel Beceriler",
        "languages_h": "Diller",
        "interests_h": "İlgi Alanları",
        "present": "günümüz",
        "location": "Köthen (Anhalt), Almanya",
    },
    "ar": {
        "title": "مطوّر Full-Stack · طالب ماجستير في علوم البيانات",
        "portfolio": "معرض أعمالي",
        "profile_h": "الملف الشخصي",
        "profile": "طالب ماجستير في علوم البيانات، حاصل على إجازة في تكنولوجيا المعلومات، ولديّ خبرة عملية في تطوير تطبيقات Full-Stack (Angular و NestJS/Node.js وقواعد بيانات SQL/NoSQL) وفي إنجاز أنظمة ERP. أعمل بطريقة منظّمة وتحليلية وموثوقة، ولديّ دافع كبير لتطبيق مهاراتي عمليًا. أعمل حاليًا طالبًا عاملًا في التطوير والبيانات والذكاء الاصطناعي لدى Trasenix، ومنفتح على فرص العمل الحر والمشاريع.",
        "experience_h": "الخبرة المهنية",
        "education_h": "التعليم",
        "projects_h": "المشاريع",
        "certs_h": "الشهادات",
        "skills_h": "المهارات التقنية",
        "soft_h": "المهارات الشخصية",
        "languages_h": "اللغات",
        "interests_h": "الاهتمامات",
        "present": "حتى الآن",
        "location": "كوتن (أنهالت)، ألمانيا",
    },
}

# Same order/ids as src/app/data/portfolio.data.ts
WORK = [
    ("TRASENIX", "Trasenix GmbH", "", "2026-09", None, 3),
    ("MSPRO_DEV", "MSPro / Velosi", "", "2025-08", "2026-03", 3),
    ("MSPRO_PFE", "MSPro", "", "2025-01", "2025-06", 2),
    ("CNC", "CNC Service", "Tunis", "2024-01", "2024-02", 2),
    ("SNCFT", "SNCFT", "Hammam-Lif", "2023-01", "2023-02", 1),
]
EDUCATION = [
    ("MASTER", "Hochschule Anhalt", "Köthen", "2026-04", None),
    ("BACHELOR", "ISET Radès", "Radès", "2022-09", "2025-06"),
    ("BAC", "Lycée Bechir Nabheni", "Hammam-Lif", "2020-09", "2021-06"),
]
PROJECTS = [
    ("TRX", "Data platform · AI reports"),
    ("SHIPNOLOGY", "Angular · NestJS · PostgreSQL · Keycloak"),
    ("CARBOTRACK", "Angular · Node.js · MySQL · Socket.IO"),
    ("PAR", "Python · XGBoost · Streamlit"),
    ("ZIWENA", "Python · Gemini · RAG · ChromaDB · Streamlit"),
    ("TRADING", "Python · Jupyter · Anaconda"),
    ("AWEN", "Angular · Node.js · MongoDB · Stripe"),
    ("CNC", "Angular · Node.js · MongoDB"),
    ("MARYOULI", "Symfony · PHP · MySQL"),
    ("PFE_PHP", "PHP · MySQL"),
    ("PARKING", "IoT · Sensors"),
]
# Clickable proof on the CV: (live demo, source code). Keep in sync with portfolio.data.ts
PROJECT_LINKS = {
    "PAR": ("https://parpredict.streamlit.app/", "https://github.com/Mahdi945/PAR_Prediction_Website"),
    "ZIWENA": (None, "https://github.com/Mahdi945/ziwena_agent"),
    "SHIPNOLOGY": ("https://velosi-front.vercel.app/", None),
    "CARBOTRACK": (None, "https://github.com/Mahdi945/PFE_Frontend"),
    "AWEN": ("https://3awen.vercel.app/accueil", "https://github.com/Mahdi945/Front_3awen"),
    "CNC": ("https://projet-murex-delta.vercel.app/", "https://github.com/Mahdi945/CNC_Front"),
    "MARYOULI": (None, "https://github.com/Mahdi945/Maryouli-Symfony-"),
    "PFE_PHP": (None, "https://github.com/Mahdi945/Site_Gestion_PFE"),
}

# (i18n id, issuer, yyyy-mm, file in public/certificates, short badge)
CERTS = [
    ("DATACAMP", "DataCamp", "2026-07", "DataCamp_Associate_Data_Scientist.pdf", "DS"),
    ("TELC", "telc gGmbH", "2025-08", "Telc_B2_Zertifikat.pdf", "B2"),
    ("BACHELOR", "ISET Radès", "2025-07", "BachelorZeugnis.pdf", "BSc"),
]
SKILLS = [
    ("DATA", "Python, pandas, NumPy, scikit-learn, XGBoost, Plotly, Streamlit, Jupyter"),
    ("FRONTEND", "Angular, TypeScript, JavaScript, HTML5, CSS3, Bootstrap"),
    ("BACKEND", "Node.js, NestJS, Express, Symfony, PHP, Java, Socket.IO, Keycloak"),
    ("DB", "PostgreSQL, MySQL, MongoDB"),
    ("TOOLS", "Git, GitHub, Docker, Anaconda, Vercel"),
]
LANGUAGE_LEVELS = [("AR", None, 100), ("FR", "C1", 90), ("EN", "B2–C1", 82), ("DE", "B2 (telc)", 72)]


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def period(lang: str, start: str, end: str | None, present: str) -> str:
    def fmt(v: str) -> str:
        y, m = v.split("-")
        return f"{MONTHS[lang][int(m) - 1]} {y}"

    return f"{fmt(start)} – {fmt(end) if end else present}"


def render(lang: str) -> str:
    t = json.loads((I18N / f"{lang}.json").read_text(encoding="utf-8"))
    c = CV_TEXT[lang]
    rtl = lang == "ar"
    photo = base64.b64encode(PHOTO.read_bytes()).decode()
    items = t["EXPERIENCE"]["ITEMS"]

    work_html = ""
    for wid, org, place, start, end, n in WORK:
        bullets = "".join(f"<li>{esc(items[wid][f'B{i}'])}</li>" for i in range(1, n + 1))
        where = f"{org} · {place}" if place else org
        work_html += f"""
        <div class="entry">
          <div class="entry-head">
            <div><h3>{esc(items[wid]['ROLE'])}</h3><span class="org">{esc(where)}</span></div>
            <span class="date">{esc(period(lang, start, end, c['present']))}</span>
          </div>
          <ul>{bullets}</ul>
        </div>"""

    edu_html = ""
    for eid, org, place, start, end in EDUCATION:
        edu_html += f"""
        <div class="entry compact">
          <div class="entry-head">
            <div><h3>{esc(items[eid]['ROLE'])}</h3><span class="org">{esc(org)} · {esc(place)}</span></div>
            <span class="date">{esc(period(lang, start, end, c['present']))}</span>
          </div>
        </div>"""

    proj_html = ""
    # Highlighted (full-width) projects; keep in sync with `featured` in portfolio.data.ts
    featured = ("TRX", "SHIPNOLOGY", "CARBOTRACK", "PAR")
    normal = [pid for pid, _ in PROJECTS if pid not in featured]
    for pid, stack in PROJECTS:
        p = t["PROJECTS"]["ITEMS"][pid]
        feat = pid in featured
        # an odd number of small cards: the last one goes full width instead of standing alone
        full = len(normal) % 2 == 1 and pid == normal[-1]
        badge = ""
        if pid == "TRX":
            badge = f"<span class='badge'>{esc(t['PROJECTS']['BADGE']['CURRENT'])}</span>"
        elif pid == "PAR":
            badge = f"<span class='badge'>{esc(t['PROJECTS']['BADGE']['TEAM'])}</span>"
        live, code = PROJECT_LINKS.get(pid, (None, None))
        links = ""
        if live:
            links += f"<a class='lnk live' href='{live}'><i></i>{esc(t['PROJECTS']['LIVE'])} ↗</a>"
        if code:
            links += f"<a class='lnk' href='{code}'>{esc(t['PROJECTS']['CODE'])} ↗</a>"
        title = esc(p['TITLE'])
        if live or code:
            title = f"<a href='{live or code}'>{title}</a>"
        proj_html += f"""
        <div class="project{' feat' if feat else ''}{' full' if full else ''}">
          <h3>{title}{badge}</h3>
          <div class="meta-row"><span class="stack" dir="ltr">{esc(stack)}</span><span class="links">{links}</span></div>
          <p>{esc(p['DESC'])}</p>
        </div>"""

    certs_html = ""
    for i, (cid, issuer, date, file, short) in enumerate(CERTS):
        ct = t["CERTS"]["ITEMS"][cid]
        y, m = date.split("-")
        certs_html += f"""
        <a class="cert c{i}" href="{PERSON['portfolio_url']}/certificates/{file}">
          <span class="seal">{short}</span>
          <span class="body">
            <h3>{esc(ct['TITLE'])}</h3>
            <span class="org">{esc(issuer)} · {MONTHS[lang][int(m) - 1]} {y}</span>
          </span>
          <span class="ext">↗</span>
        </a>"""

    skills_html = "".join(
        f"<div class='skill'><h4>{esc(t['SKILLS']['GROUPS'][g])}</h4><p dir='ltr'>{esc(s)}</p></div>" for g, s in SKILLS
    )
    soft_html = "".join(f"<li>{esc(v)}</li>" for v in t["SKILLS"]["SOFT"].values())
    lang_html = "".join(
        f"""<li><div class="row"><span>{esc(t['ABOUT']['LANG'][k])}</span>
            <span class="lvl">{esc(level or t['ABOUT']['LANG']['NATIVE'])}</span></div>
            <div class="bar"><span style="width:{w}%"></span></div></li>"""
        for k, level, w in LANGUAGE_LEVELS
    )
    interests_html = "".join(f"<li>{esc(v)}</li>" for v in t["ABOUT"]["INTEREST"].values())

    return f"""<!doctype html>
<html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}">
<head>
<meta charset="utf-8">
<title>Mehdi Bey – CV ({lang.upper()})</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=block">
<style>
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing: border-box; }}
  :root {{ --ink:#1c1530; --muted:#564c6b; --line:#ece4f3; --accent:#d93d14; --accent2:#7c3aed; --soft:#fbf6f2; }}
  html, body {{ margin:0; padding:0; }}
  body {{
    font-family: {"'IBM Plex Sans Arabic'," if rtl else ""} 'Inter', 'Segoe UI', Arial, sans-serif;
    color: var(--ink); font-size: 8.6pt; line-height: 1.36;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }}
  .page {{ width: 210mm; height: 297mm; display: grid; grid-template-columns: 1fr 64mm; grid-template-rows: max-content 1fr; align-content: start; overflow: hidden; break-after: page; }}
  .page2 {{ width: 210mm; padding: 8mm 13mm 4mm; }}
  .page2 .mini {{ display:flex; justify-content:space-between; align-items:baseline; padding-bottom: 2.6mm; margin-bottom: 4.5mm; border-bottom: 2px solid transparent; border-image: linear-gradient(90deg,#ff7a50,#ff4f9a,#9b6bff) 1; }}
  .page2 .mini strong {{ font-family: {"'IBM Plex Sans Arabic'," if rtl else ""} 'Space Grotesk','Inter',sans-serif; font-size: 13pt; }}
  .page2 .mini span {{ color: var(--muted); font-size: 8.6pt; }}
  .grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 2.1mm 5mm; }}
  .grid .project {{ padding: 2.1mm 3.4mm; border: 1px solid var(--line); border-radius: 2.4mm; margin: 0; background: #fff; }}
  .grid .project.feat {{ border-color: #fbcfe0; background: linear-gradient(120deg,#fff4ee,#f6f0ff); }}
  .grid .project.full {{ grid-column: 1 / -1; }}
  .certs {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; align-items: stretch; }}
  .cert {{ position: relative; display: flex; align-items: center; gap: 2.6mm; min-height: 14mm; padding: 2.2mm 6mm 2.2mm 2.6mm; border: 1px solid var(--line); border-radius: 2.4mm; color: inherit; text-decoration: none; background: #fff; break-inside: avoid; }}
  [dir=rtl] .cert {{ padding: 2.2mm 2.6mm 2.2mm 6mm; }}
  .cert .seal {{ flex: none; display: grid; place-items: center; width: 9mm; height: 9mm; border-radius: 2.2mm; color: #fff; font-weight: 700; font-size: 7.4pt; letter-spacing: .2px; background: linear-gradient(135deg,#ff7a50,#ff4f9a); }}
  .cert.c1 .seal {{ background: linear-gradient(135deg,#ff4f9a,#8b5cf6); }}
  .cert.c2 .seal {{ background: linear-gradient(135deg,#f5a524,#ff7a50); }}
  .cert .body {{ display: flex; flex-direction: column; gap: .5mm; min-width: 0; }}
  .cert h3 {{ font-size: 8.4pt; line-height: 1.22; }}
  .cert .org {{ font-size: 7.6pt; }}
  .cert .ext {{ position: absolute; top: 1.6mm; inset-inline-end: 2mm; color: var(--accent); font-size: 8pt; font-weight: 700; }}
  .meta-row {{ display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; margin: .6mm 0 1mm; }}
  .links {{ display: flex; gap: 2.4mm; flex: none; white-space: nowrap; }}
  .lnk {{ font-size: 7.4pt; font-weight: 600; color: var(--accent); text-decoration: none; }}
  .lnk.live i {{ display: inline-block; width: 1.5mm; height: 1.5mm; border-radius: 50%; background: #16a34a; margin-inline-end: 1mm; vertical-align: .2mm; }}
  .project h3 a {{ color: inherit; text-decoration: none; }}
  .project .stack {{ display:block; margin: 0; margin-inline-start: 0; }}
  [dir=rtl] .project .stack {{ text-align: right; }}
  .badge {{ display:inline-block; font-size: 7pt; font-weight: 600; color:#be185d; background:#ffe4ef; border-radius: 1mm; padding: .2mm 1.4mm; margin-inline-start: 1.5mm; vertical-align: middle; }}
  header {{
    grid-column: 1 / -1; display: flex; align-items: center; gap: 7mm;
    padding: 7.5mm 11mm 7.5mm; color: #fff;
    background: linear-gradient(120deg, #1d2127 0%, #262b33 55%, #2f353e 100%);
    position: relative; overflow: hidden;
  }}
  header::after {{ content:''; position:absolute; inset:auto 0 0 0; height:3px; background: linear-gradient(90deg,#ff7a50,#ff4f9a); }}
  header img {{ width: 28mm; height: 28mm; border-radius: 50%; object-fit: cover; border: 3px solid rgba(255,255,255,.85); flex: none; }}
  header .id {{ flex: 1; }}
  h1 {{ font-family: {"'IBM Plex Sans Arabic'," if rtl else ""} 'Space Grotesk', 'Inter', sans-serif; font-size: 27pt; margin: 0; letter-spacing: -.5px; line-height: 1.05; }}
  .title {{ margin-top: 1.5mm; font-size: 11pt; color: #ffc4a8; font-weight: 500; }}
  .contact {{ margin-top: 3.5mm; display: flex; flex-wrap: wrap; gap: 1.4mm 3.6mm; font-size: 7.9pt; color: #e2e8f0; }}
  .contact a {{ color: inherit; text-decoration: none; }}
  .contact b {{ color: #ffb38f; font-weight: 600; margin-inline-end: 1mm; }}
  .contact a.portfolio {{ color: #ffc83d; font-weight: 600; text-decoration: underline; text-underline-offset: 0.6mm; }}
  main {{ padding: 7mm 7mm 8mm 13mm; }}
  [dir=rtl] main {{ padding: 7mm 13mm 8mm 7mm; }}
  aside {{ padding: 7mm 8mm 8mm 7mm; background: var(--soft); border-inline-start: 1px solid var(--line); }}
  aside h2 {{ font-size: 9pt; letter-spacing: .5px; }}
  section {{ margin-bottom: 3.4mm; }}
  h2 {{
    font-size: 10.5pt; text-transform: uppercase; letter-spacing: .9px; color: var(--accent);
    margin: 0 0 2.6mm; padding-bottom: 1.4mm; border-bottom: 1.5px solid var(--line); display:flex; align-items:center; gap:2mm;
  }}
  [dir=rtl] h2 {{ letter-spacing: 0; }}
  h2::before {{ content:''; width: 2.2mm; height: 2.2mm; border-radius: 1mm; background: linear-gradient(135deg,#ff7a50,#9b6bff); }}
  h3 {{ font-size: 10pt; margin: 0; font-weight: 650; }}
  h4 {{ font-size: 8.8pt; margin: 0 0 .6mm; color: var(--ink); }}
  p {{ margin: 0; }}
  .profile {{ color: var(--muted); text-align: justify; }}
  .entry {{ margin-bottom: 2.3mm; break-inside: avoid; }}
  .entry.compact {{ margin-bottom: 2.1mm; }}
  .entry-head {{ display: flex; justify-content: space-between; gap: 4mm; align-items: baseline; }}
  .org {{ color: var(--accent2); font-weight: 600; font-size: 8.8pt; }}
  .date {{ white-space: nowrap; font-size: 8.3pt; color: var(--muted); font-weight: 600; }}
  ul {{ margin: 0.8mm 0 0; padding-inline-start: 4.2mm; color: var(--muted); }}
  li {{ margin-bottom: .6mm; }}
  li::marker {{ color: var(--accent); }}
  .project {{ margin-bottom: 2.6mm; break-inside: avoid; }}
  .project h3 {{ font-size: 9.3pt; }}
  .project p {{ color: var(--muted); font-size: 8.5pt; line-height: 1.34; }}
  .stack {{ font-weight: 500; font-size: 7.6pt; color: var(--accent2); margin-inline-start: 1.5mm; }}
  .skill {{ margin-bottom: 2.6mm; }}
  .skill p {{ color: var(--muted); font-size: 8.6pt; text-align: start; }}
  [dir=rtl] .skill p {{ text-align: right; }}
  aside ul {{ list-style: none; padding: 0; margin: 0; }}
  aside li {{ position: relative; padding-inline-start: 3.6mm; color: var(--muted); }}
  aside li::before {{ content:''; position:absolute; inset-inline-start:0; top:1.9mm; width:1.6mm; height:1.6mm; border-radius:50%; background: var(--accent); }}
  .langs li {{ padding: 0; margin-bottom: 2.2mm; }}
  .langs li::before {{ display: none; }}
  .row {{ display: flex; justify-content: space-between; color: var(--ink); font-weight: 500; }}
  .lvl {{ color: var(--muted); font-size: 8pt; }}
  .bar {{ height: 1.6mm; background: #e2e8f0; border-radius: 1mm; margin-top: .8mm; overflow: hidden; }}
  .bar span {{ display:block; height:100%; background: linear-gradient(90deg,#ff7a50,#ff4f9a); border-radius: inherit; }}
  [dir=rtl] .bar span {{ margin-inline-start: auto; background: linear-gradient(270deg,#ff7a50,#ff4f9a); }}
  .page-break {{ break-before: page; }}
</style>
</head>
<body>
<div class="page">
  <header>
    <img src="data:image/jpeg;base64,{photo}" alt="">
    <div class="id">
      <h1>{esc(PERSON['name'])}</h1>
      <div class="title">{esc(c['title'])}</div>
      <div class="contact" dir="ltr">
        <span><b>✉</b><a href="mailto:{PERSON['email']}">{PERSON['email']}</a></span>
        <span><b>☎</b>{PERSON['phone']}</span>
        <span><b>⌂</b>{esc(c['location'])}</span>
        <span><b>◎</b><a class="portfolio" href="{PERSON['portfolio_url']}"><bdi>{esc(c['portfolio'])}</bdi> ↗</a></span>
        <span><b>⌥</b><a href="{PERSON['github_url']}">{PERSON['github']}</a></span>
        <span><b>in</b><a href="{PERSON['linkedin_url']}">{PERSON['linkedin']}</a></span>
      </div>
    </div>
  </header>

  <main>
    <section><h2>{esc(c['profile_h'])}</h2><p class="profile">{esc(c['profile'])}</p></section>
    <section><h2>{esc(c['experience_h'])}</h2>{work_html}</section>
    <section><h2>{esc(c['education_h'])}</h2>{edu_html}</section>
  </main>

  <aside>
    <section><h2>{esc(c['skills_h'])}</h2>{skills_html}</section>
    <section><h2>{esc(c['languages_h'])}</h2><ul class="langs">{lang_html}</ul></section>
    <section><h2>{esc(c['soft_h'])}</h2><ul>{soft_html}</ul></section>
    <section><h2>{esc(c['interests_h'])}</h2><ul>{interests_html}</ul></section>
  </aside>
</div>
<div class="page2">
  <div class="mini"><strong>{esc(PERSON['name'])}</strong><span>{esc(c['title'])}</span></div>
  <section><h2>{esc(c['projects_h'])}</h2><div class="grid">{proj_html}</div></section>
  <section><h2>{esc(c['certs_h'])}</h2><div class="certs">{certs_html}</div></section>
</div>
</body>
</html>"""


def find_browser() -> str:
    candidates = [
        os.environ.get("CHROME_PATH", ""),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        shutil.which("google-chrome") or "",
        shutil.which("chromium") or "",
    ]
    for c in candidates:
        if c and Path(c).exists():
            return c
    sys.exit("Chrome/Edge not found – set CHROME_PATH.")


def main(langs: list[str]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    browser = find_browser()
    with tempfile.TemporaryDirectory() as tmp:
        for lang in langs:
            src = Path(tmp) / f"cv_{lang}.html"
            src.write_text(render(lang), encoding="utf-8")
            pdf = OUT / f"Mehdi_Bey_CV_{lang.upper()}.pdf"
            subprocess.run(
                [
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-pdf-header-footer",
                    "--virtual-time-budget=8000",
                    f"--print-to-pdf={pdf}",
                    src.as_uri(),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            print(f"✓ {pdf.relative_to(ROOT)}")
            if os.environ.get("KEEP_HTML"):
                shutil.copy(src, OUT / src.name)


if __name__ == "__main__":
    selected = [a.lower() for a in sys.argv[1:]] or LANGS
    unknown = set(selected) - set(LANGS)
    if unknown:
        sys.exit(f"Unknown language(s): {', '.join(sorted(unknown))}")
    main(selected)
