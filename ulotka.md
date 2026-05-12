# Strategia i Zawartość Ulotki HACCP Pilot (V4 - Targi Technologiczne)

Ten dokument zawiera podsumowanie ustaleń oraz aktualnej zawartości ulotki A5 przygotowanej specjalnie na **targi technologiczne**.

---

## 1. Strategia Komunikacji
- **Grupa docelowa:** Właściciele restauracji, hoteli, piekarni i innych biznesów gastronomicznych szukający stabilnych rozwiązań cyfrowych.
- **Kluczowy przekaz:** Bezpieczeństwo biznesu i święty spokój (compliance) gwarantowany przez potężną technologię (IoT, Cloud).
- **Styl wizualny:** Premium Dark Mode (Deep Navy), profesjonalna fotografia hero, przejrzysta ikonografia.

---

## 2. Zawartość Ulotki (Copywriting)

### Strona 1 - Front
- **Eyebrow:** IoT UbiBot · Chmura Supabase · Alerty SMS
- **Nagłówek:** Twój biznes zawsze **gotowy** na kontrolę.
- **Podtytuł:** Bez stresu, bez papieru. Zyskaj 100% cyfrowej automatyzacji dzięki architekturze Online-First od HACCP Pilot.
- **Zasoby graficzne:** Logo HACCP Pilot, nagroda EuroGastro 2026, zdjęcie `ciemny.jpeg` (tablet w kuchni).

### Strona 2 - Rewers
Cztery kluczowe moduły operacyjne:

1. **Monitoring Temperatur IoT (UbiBot):** Przemysłowe sensory WS1P-B mierzą temp. 24/7. Alert SMS w razie awarii chłodni.
2. **Architektura Online-First & Chmura Supabase:** Dane spływają do bezpiecznej chmury Supabase. Edge Functions analizują ryzyko i wysyłają natychmiastowe powiadomienia.
3. **Higiena GHP i Procesy GMP:** Checklisty na wytrzymałym tablecie (IP68). Koniec z papierowymi kartkami.
4. **Kadry i Raporty PDF:** Automatyczne raporty dla Sanepidu. Dashboard badań sanitarnych pracowników.

---

## 3. Dane Kontaktowe i CTA
Na dole ulotki znajdują się dane opiekuna demo:
- **Opiekun:** Tomasz Rogala
- **Telefon:** 880 103 113
- **E-mail:** tomasz.rogala@flowsforge.com
- **Zdjęcie:** `zdjecie.jpg` (zintegrowane w okręgu)
- **Strona WWW:** www.haccppilot.pl
- **Kod QR:** `qrcode_www.haccppilot.pl.png` (prowadzi do formularza demo)

---

## 4. Kluczowe Informacje Techniczne (ze Specyfikacji V4)
- **Integracja IoT:** System oparty na rozwiązaniu **UbiBot** (sensor WS1P-B, sonda zewnętrzna EXT2).
- **Backend:** **Supabase** (PostgreSQL, Auth, Edge Functions, RLS, Storage).
- **Frontend:** Aplikacja stworzona w **Flutter** (multi-platform: tablet kiosk, web).
- **Infrastruktura:** Architektura Online-First z nienaruszalnością logów pomiarowych w `temperature_logs`.
- **Powiadomienia:** Wysyłka alertów przez Resend (e-mail) oraz SMSAPI.pl (SMS).
- **Bezpieczeństwo:** Pełna izolacja danych lokali przez `venue_id` i polityki Row Level Security (RLS).
