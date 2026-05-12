# Specyfikacja Projektu HACCP Pilot V4

**Status dokumentu:** aktualna specyfikacja produktowo-techniczna  
**Data opracowania:** 2026-05-07  
**Cel dokumentu:** opis projektu pod komunikację marketingową, sprzedażową i techniczną  
**Źródła aktualizacji:** `directives/00_Architecture_Master_Plan.md`, `UI_description.md`, `changelog.md`, `supabase.md`, `Logowanie.md`, `nowe_logowanie.md`, dokumenty UbiBot oraz aktualna struktura repozytorium

---

## 1. Streszczenie

HACCP Pilot to cyfrowy system operacyjny dla gastronomii, który przenosi papierową dokumentację HACCP, kontrole temperatur, checklisty GHP/GMP, raportowanie Sanepid oraz zarządzanie personelem do jednej aplikacji Flutter z backendem Supabase.

Projekt jest tworzony jako aplikacja kioskowa i webowa dla restauracji. Tablet w lokalu działa jako stanowisko operacyjne dla pracowników, a manager korzysta z funkcji administracyjnych, raportowych i konfiguracyjnych. System jest projektowany pod realia kuchni: duży dotyk, praca w rękawiczkach, czytelne alarmy, minimalna liczba kroków i mocny nacisk na integralność danych.

Najważniejsza zmiana względem starej specyfikacji V3: aktywnym źródłem danych IoT jest **UbiBot**, a nie Efento. UbiBot wysyła pomiary do `ubibot-webhook`, który zapisuje temperatury bezpośrednio do `temperature_logs`. Historyczne elementy Efento nadal istnieją w repozytorium jako dane, migracje, funkcje i dokumenty przejściowe, ale produktowo komunikujemy UbiBot jako aktualną integrację.

---

## 2. Pozycjonowanie Marketingowe

### 2.1 Obietnica produktu

HACCP Pilot pomaga restauracji utrzymać gotowość do kontroli Sanepidu każdego dnia, bez papierowych segregatorów, ręcznego przepisywania temperatur i rozproszonych checklist. System zamienia obowiązki HACCP w codzienny, prosty workflow: pracownik wykonuje zadania na tablecie, manager widzi alerty i raporty, a dokumentacja pozostaje uporządkowana w chmurze.

### 2.2 Korzyści dla restauracji

- **Mniej papieru i mniej chaosu:** dokumenty HACCP, rejestry i raporty są dostępne cyfrowo.
- **Szybsza reakcja na ryzyko:** monitoring temperatur i alarmy pomagają wykryć problem zanim stanie się stratą towaru.
- **Gotowość do kontroli:** raporty PDF, historia wpisów i archiwum ułatwiają pokazanie kompletnej dokumentacji.
- **Rozliczalność pracy:** wpisy są powiązane z pracownikiem, strefą, lokalem i czasem wykonania.
- **Skalowanie na wiele restauracji:** jeden system obsługuje wiele lokali, urządzeń i ról.
- **Bezpieczna izolacja danych:** każdy lokal działa w swoim zakresie `venue_id`, wspieranym przez RLS i kontrakty RPC.

### 2.3 Korzyści dla managera

- centralny dashboard z modułami i badge'ami wymagającymi uwagi,
- szybkie zarządzanie personelem, PIN-ami, datami badań Sanepid i rolami,
- konfiguracja produktów, pomieszczeń, firm odbierających odpady i danych lokalu,
- alarmy temperatur e-mail/SMS,
- raporty i archiwum dokumentów gotowe do udostępnienia.

### 2.4 Korzyści dla pracownika

- logowanie PIN-em zamiast kont i haseł,
- duże przyciski i formularze dopasowane do pracy w kuchni,
- jasne komunikaty błędów i ostrzeżeń,
- checklisty i formularze prowadzące krok po kroku,
- mniej ręcznego pisania i mniej ryzyka pomyłek.

---

## 3. Aktualna Architektura

### 3.1 Stos technologiczny

| Warstwa | Technologia | Rola |
|:--|:--|:--|
| Frontend | Flutter / Dart | Aplikacja tablet, web i przyszłe warianty mobilne |
| Stan aplikacji | Riverpod | Jednolity model stanu, providery modułowe |
| Routing | GoRouter | Centralny routing, guardy auth/role/PIN reset |
| Backend | Supabase | PostgreSQL, Auth, RLS, Storage, Edge Functions |
| Baza danych | PostgreSQL | Źródło prawdy dla danych HACCP i konfiguracji |
| Pliki | Supabase Storage | Raporty, branding, zdjęcia odpadów |
| Integracja IoT | UbiBot + Supabase Edge Function | Automatyczne pomiary temperatur |
| Powiadomienia | Resend + SMSAPI.pl | Alarmy e-mail i SMS |
| Raporty | Flutter PDF + Edge Functions | PDF, archiwizacja, raporty miesięczne |
| Dystrybucja | Android APK, web, Firebase/GitHub Actions | Build i testowanie aplikacji |

### 3.2 Model architektoniczny

Projekt działa w modelu **Online-First**. Supabase jest centralnym źródłem prawdy, a klient Flutter nie powinien utrzymywać własnej, równoległej logiki autoryzacji ani lokalnego źródła danych HACCP.

Warstwa aplikacji stosuje układ:

```text
Screen/Widget -> Provider/Notifier -> Repository -> SupabaseService -> Supabase
```

Zasady:

- ekrany nie wywołują Supabase bezpośrednio,
- logika domenowa trafia do repository/provider, a logika wspólna do `core` lub `shared`,
- integracje zewnętrzne i sekrety działają po stronie Supabase Edge Functions,
- dane użytkownika, lokalu i strefy są zawężane przez `venue_id`, RLS i RPC,
- klient Flutter pozostaje read-side dla monitoringu IoT.

### 3.3 Struktura modułów

Aktualna aplikacja jest podzielona feature-first:

```text
lib/features/
  dashboard
  m01_auth
  m02_monitoring
  m03_gmp
  m04_ghp
  m05_waste
  m06_reports
  m07_hr
  m08_settings
  m09_service_vehicles
  shared
```

Każdy moduł posiada własne ekrany, providery, repository, modele i konfigurację, a wspólne komponenty UI i formularze dynamiczne są utrzymywane w `core` oraz `shared`.

---

## 4. UX i Design System

HACCP Pilot jest projektowany jako aplikacja robocza, a nie klasyczna strona marketingowa. Interfejs musi być szybki, skanowalny i odporny na warunki pracy w gastronomii.

### 4.1 Zasady UX

- minimalny target dotykowy: 60x60 dp,
- tryb kioskowy i obsługa w rękawiczkach,
- dedykowane kontrolki: numpad, steppery, date picker, time picker,
- jeden główny CTA na ekran,
- wyraźne stany `loading`, `error`, `empty`, `success`,
- akcje krytyczne potwierdzane intencjonalnie, np. long press,
- błędy po polsku, z jasnym powodem i możliwością ponowienia.

### 4.2 Styl wizualny

Domyślny motyw aplikacji to premium dark mode: ciemne tło, glassmorphism, złoty akcent `#D4AF37`, czytelne statusy semaforowe i precyzyjne ikony. Od V1.0.5 aplikacja obsługuje również light mode jako wybór użytkownika w M08 Settings.

Korzyść marketingowa: system wygląda profesjonalnie na sali, w kuchni i przy kontroli. Nie przypomina arkusza kalkulacyjnego ani formularza administracyjnego, tylko nowoczesne narzędzie operacyjne dla restauracji.

---

## 5. Moduły Produktowe

## M01 - Auth, Sesja i Dostęp

### Co robi moduł

M01 odpowiada za start aplikacji, logowanie webowe, logowanie PIN, wybór strefy, reset PIN, pairing tabletu oraz recovery sesji kiosku. Rozdziela dwa światy: manager loguje się e-mailem i hasłem, a pracownik w codziennej pracy używa PIN-u.

### Aktualny flow

- Web startuje przez `/web-login`.
- APK bez konfiguracji prowadzi do `/web-login`.
- Manager może sparować tablet w M08 przyciskiem `PRZYPNIJ KIOSK`.
- Sparowany tablet odzyskuje sesję przez istniejącą sesję, `kiosk_refresh_token` albo challenge-response.
- Pracownik loguje się PIN-em przez RPC `login_with_pin`.
- Po PIN użytkownik wybiera strefę i przechodzi do huba.

### Mechanizmy bezpieczeństwa

- PIN nie jest hashowany po stronie Dart, tylko weryfikowany server-side.
- Device Pairing używa `kiosk_bindings`, `kiosk_challenges` i Edge Function `kiosk-auth`.
- `kiosk-auth` weryfikuje podpis challenge i wydaje sesję kiosku dla konkretnego `venue_id`.
- Web używa sesji in-memory, bez utrwalania w `localStorage`.
- Recovery rozróżnia błędny PIN, problem sesji i problem sieci.

### Korzyść dla klienta

Pracownik nie musi znać haseł ani kont administracyjnych. Manager zachowuje kontrolę nad urządzeniami, a restauracja może mieć wiele tabletów przypiętych do tego samego lokalu.

---

## M02 - Monitoring Temperatur i Alarmy UbiBot

### Co robi moduł

M02 pokazuje aktualny stan sensorów temperatury, historię pomiarów, wykresy, tabelę 7 dni, alarmy, adnotacje i status synchronizacji. To moduł odpowiedzialny za codzienną kontrolę chłodni, mroźni i innych punktów krytycznych.

### Aktualna integracja IoT: UbiBot

Aktywny sensor to **UbiBot WS1P-B**. Dane techniczne z aktualnego planu:

| Parametr | Wartość |
|:--|:--|
| Model | `ubibot-ws1pb` |
| Channel ID | `125670` |
| Pole temperatury | `field8` - zewnętrzna sonda EXT2 |
| MAC | `08:f9:e0:f7:77:e8` |
| Serial | `X6Q7M98GWS1P` |
| Źródło w bazie | `source='ubibot_webhook'` |

UbiBot wysyła payload do:

```text
supabase/functions/ubibot-webhook
```

Funkcja:

- przyjmuje tylko POST,
- używa sekretu w query param `?secret=...`, bo UbiBot nie wspiera custom headers,
- zwraca plain text `SUCCESS`,
- mapuje `channel_id` przez `ubibot_device_map`,
- zapisuje pomiary do `temperature_logs`,
- używa deterministycznego `source_ref` dla idempotencji.

### Alarmy

System korzysta z progu temperatury z ustawień lokalu (`venues.temp_threshold`) i z parametru `alarm_consecutive_threshold`. Gdy pomiar jest alarmowy, webhook może uruchomić fire-and-forget do:

- `alarm-email-notify`,
- `alarm-sms-notify`.

Powiadomienia trafiają do managera przez e-mail i SMS, jeśli skonfigurowano odpowiednie dane w M08.

### UI modułu

- dashboard sensorów z trendami,
- statusy `ok`, `delayed`, `stale`, `no_data`,
- wykres z progami i markerami zdarzeń,
- tabela 7 dni z filtrami i sortowaniem,
- panel alarmów aktywnych i historycznych,
- ACK alarmu przez intencjonalną akcję,
- adnotacje bez modyfikowania surowych danych.

### Korzyść dla klienta

Restauracja ogranicza ryzyko utraty towaru i może udowodnić, że monitoring temperatur był prowadzony w sposób ciągły. Manager nie musi ręcznie sprawdzać lodówek kilka razy dziennie, a alarmy skracają czas reakcji.

---

## M03 - GMP: Procesy Produkcyjne

### Co robi moduł

M03 digitalizuje procesy Dobrej Praktyki Produkcyjnej. Formularze GMP zapisują operacje związane z produkcją żywności, obróbką cieplną, chłodzeniem i dostawami.

### Ekrany i procesy

- wybór procesu GMP,
- pieczenie mięsa,
- chłodzenie żywności,
- kontrola dostaw,
- historia wpisów GMP.

### Dane i kontrakty

- zapisy trafiają do `haccp_logs` jako `category='gmp'`,
- formularze korzystają z definicji dynamicznych,
- produkty są pobierane z M08 jako słowniki scoped do lokalu,
- historia utrzymuje kompatybilność z legacy `form_id`.

### Korzyść dla klienta

Pracownik wykonuje rejestr GMP na tablecie, a manager otrzymuje spójne dane do raportu. Krytyczne parametry, takie jak temperatura wewnętrzna czy czas chłodzenia, nie giną w papierowych kartach.

---

## M04 - GHP: Higiena i Checklisty

### Co robi moduł

M04 obsługuje Dobrą Praktykę Higieniczną: checklisty personelu, pomieszczeń, konserwacji, dezynfekcji i środków czystości.

### Ekrany i procesy

- wybór kategorii checklisty,
- checklista personelu,
- checklista pomieszczeń,
- konserwacja i dezynfekcja,
- rejestr środków czystości,
- historia checklist z filtrami i detalem.

### Dane i kontrakty

- zapisy trafiają do `haccp_logs` jako `category='ghp'`,
- kanoniczne `form_id`: `ghp_personnel`, `ghp_rooms`, `ghp_maintenance`, `ghp_chemicals`,
- payload zawiera `execution_date`, `execution_time`, `answers` i opcjonalne `notes`,
- checklista personelu korzysta z M07,
- checklista pomieszczeń korzysta ze słowników M08.

### Korzyść dla klienta

Codzienne zadania higieniczne są wykonywane według jednego standardu. Manager widzi, czy checklisty zostały zrobione, a restauracja ma historię działań na potrzeby kontroli.

---

## M05 - Odpady i BDO

### Co robi moduł

M05 obsługuje rejestrację odpadów, historię wpisów oraz dokumentację zdjęciową odbioru. Wspiera procesy związane z BDO i KPO.

### Funkcje

- panel odpadów,
- formularz rejestracji odpadu,
- ekran aparatu do zdjęcia dokumentu,
- historia odpadów,
- wybór firmy odbierającej odpady z M08.

### Dane

- wpisy trafiają do `waste_records`,
- zdjęcia trafiają do bucketu `waste-docs`,
- firmy odbierające odpady są słownikiem lokalu, a nie hardcoded listą.

### Korzyść dla klienta

Restauracja ma uporządkowany rejestr odpadów i dowody odbioru w jednym miejscu. To zmniejsza ryzyko braków dokumentacyjnych i przyspiesza przygotowanie do audytu.

---

## M06 - Raporty, PDF i Archiwum

### Co robi moduł

M06 generuje i archiwizuje raporty HACCP. Łączy dane z monitoringu, GMP, GHP, odpadów i samochodów służbowych.

### Typy raportów

- CCP-1: raport temperatur,
- CCP-2: raport pieczenia,
- CCP-3: raport chłodzenia,
- GHP miesięczny,
- GMP dzienny,
- odpady,
- snapshot M09 samochodów służbowych.

### Funkcje

- panel raportów,
- preview raportu,
- archiwum zapisanych raportów,
- podgląd i pobieranie PDF,
- status Google Drive,
- cache i metadata w `generated_reports`.

### Automatyzacja miesięczna

Sprint 38 dodał miesięczne raporty e-mail:

- `venues.report_email` jako konfiguracja odbiorcy,
- `pg_cron` i `pg_net` uruchamiają `monthly-report-email`,
- Edge Function generuje PDF i wysyła przez Resend,
- Flutter służy tylko do konfiguracji adresu.

Sprint 39 dodał regułę raportu temperatur 2 razy dziennie:

- okno poranne 07:00-07:59,
- okno wieczorne 23:00-23:59,
- fallback do minimum dobowego, gdy brakuje obu okien.

### Korzyść dla klienta

Raporty przestają być ręcznym obowiązkiem. Manager może przygotować dokumentację dla kontroli szybciej, a miesięczne podsumowania trafiają na e-mail bez ręcznego generowania.

---

## M07 - HR i Badania Sanepid

### Co robi moduł

M07 zarządza personelem, rolami, aktywnością, PIN-ami, strefami i datami badań Sanepid.

### Funkcje

- dashboard HR,
- lista pracowników aktywnych i nieaktywnych,
- profil pracownika,
- dodanie pracownika,
- zmiana roli,
- zmiana stref,
- zmiana PIN,
- aktualizacja daty Sanepid,
- alerty expired/expiring.

### Role

Aktualny model ról obejmuje m.in. owner, manager, kucharz, barman i kelner. Trasy HR są dostępne tylko dla manager/owner.

### Korzyść dla klienta

Manager widzi, kto może pracować, komu kończą się badania i kto ma dostęp do jakich stref. System nie blokuje operacji kuchni, ale wyraźnie pokazuje ryzyka kadrowe.

---

## M08 - Ustawienia Lokalu

### Co robi moduł

M08 jest centrum konfiguracji restauracji. Pozwala managerowi dostosować dane lokalu, branding, produkty, pomieszczenia, firmy odbierające odpady, powiadomienia i urządzenia kiosku.

### Funkcje

- dane lokalu i logo,
- produkty i pomieszczenia scoped do `venue_id`,
- firmy odbierające odpady,
- ustawienia progu temperatury,
- `alarm_email`,
- `alarm_sms_phone`,
- `alarm_consecutive_threshold`,
- `report_email`,
- przełącznik dark/light mode,
- zarządzanie kioskiem,
- lista urządzeń kiosku i odpinanie urządzeń.

### Korzyść dla klienta

Restauracja może dostosować system do własnych produktów, pomieszczeń i procedur bez ingerencji programisty. To zmniejsza koszt wdrożenia kolejnych lokali i poprawia jakość raportów.

---

## M09 - Samochody Służbowe i Compliance Floty

### Co robi moduł

M09 obsługuje kartotekę samochodów służbowych oraz historię badań Sanepid lub kontroli wymaganych dla pojazdów używanych w działalności.

### Funkcje

- dashboard samochodów,
- lista aktywnych pojazdów,
- dodanie pojazdu,
- profil pojazdu,
- dodanie badania,
- aktywacja/dezaktywacja,
- statusy `valid`, `expiring`, `expired`, `no_data`,
- integracja z M06 jako raport `service_vehicles_snapshot`.

### Korzyść dla klienta

Manager widzi ryzyka związane z pojazdami, które mogą wpływać na odbiór dostaw, transport lub zgodność operacyjną. Raport snapshot ułatwia pokazanie aktualnego stanu floty.

---

## 6. Dashboard Hub

Dashboard jest centralnym punktem pracy po zalogowaniu. Kafle prowadzą do M02-M09, a badge'e oznaczają wyłącznie rzeczy wymagające uwagi, nie liczniki aktywności.

Semantyka badge'y:

- Monitoring: liczba niepotwierdzonych alarmów,
- GHP: `!`, gdy brak dzisiejszych checklist w bieżącej strefie,
- HR: wygasłe lub kończące się badania,
- Samochody: wygasłe, kończące się lub brak danych,
- GMP i Odpady: bez badge'a, ponieważ są procesami event-driven.

Korzyść marketingowa: manager widzi priorytety od razu po wejściu do aplikacji, bez przekopywania się przez raporty.

---

## 7. Dane, Bezpieczeństwo i Integralność HACCP

### 7.1 Multi-tenant i scope

Podstawą izolacji danych jest `venue_id`. System używa:

- RLS na tabelach HACCP,
- RPC dla operacji krytycznych,
- `venue_id` w sesji/JWT,
- zawężania w repository,
- guardów roli w routerze.

Brak filtra `venue_id` w danych HACCP jest traktowany jako ryzyko krytyczne.

### 7.2 Nienaruszalność danych pomiarowych

Surowe pomiary temperatur są rekordami audytowymi. System pozwala na ACK, adnotacje i kontrolowaną edycję przez dedykowane RPC, ale nie powinien ukrywać historii ani usuwać danych audytowych.

### 7.3 RLS i operacje krytyczne

Tabele operacyjne HACCP, odpady, raporty, sensory i pracownicy są objęte politykami RLS lub kontrolowanymi RPC. Destrukcyjne SQL, szerokie `DELETE` i zmiany w danych audytowych wymagają osobnej zgody i runbooka.

### 7.4 Sekrety

Sekrety runtime, service role, Resend, SMSAPI, Drive i UbiBot pozostają po stronie Supabase Edge Functions lub konfiguracji CI/CD. Flutter nie powinien przechowywać sekretów runtime.

---

## 8. Integracje Zewnętrzne

### 8.1 UbiBot

UbiBot jest aktualnym aktywnym źródłem pomiarów temperatury. Integracja jest prostsza niż poprzedni pipeline Efento: jeden webhook, direct-write, idempotencja przez `source_ref`, brak queue/worker dla podstawowego przepływu.

### 8.2 E-mail

Resend obsługuje:

- alarmy temperatur,
- miesięczne raporty HACCP.

### 8.3 SMS

SMSAPI.pl obsługuje alarmy SMS dla temperatur, jeśli w M08 podano numer telefonu.

### 8.4 Google Drive i Storage

System posiada warstwę Drive Upload przez Edge Function oraz lokalny storage raportów w Supabase. Raporty i zdjęcia są przechowywane w bucketach:

- `reports`,
- `branding`,
- `waste-docs`.

---

## 9. Aktualny Routing

Najważniejsze trasy:

| Ścieżka | Moduł |
|:--|:--|
| `/` | Splash |
| `/web-login` | Logowanie e-mail/hasło |
| `/login` | PIN Pad |
| `/zone-select` | Wybór strefy |
| `/pin-reset` | Reset PIN |
| `/hub` | Dashboard |
| `/monitoring`, `/monitoring/alarms`, `/monitoring/chart/:deviceId` | M02 |
| `/gmp`, `/gmp/roasting`, `/gmp/cooling`, `/gmp/delivery`, `/gmp/history` | M03 |
| `/ghp`, `/ghp/checklist`, `/ghp/history`, `/ghp/chemicals` | M04 |
| `/waste`, `/waste/register`, `/waste/camera`, `/waste/history` | M05 |
| `/reports`, `/reports/preview/*`, `/reports/history`, `/reports/drive` | M06 |
| `/hr`, `/hr/list`, `/hr/add`, `/hr/employee/:id` | M07 |
| `/settings`, `/settings/products`, `/settings/kiosk-devices` | M08 |
| `/vehicles`, `/vehicles/list`, `/vehicles/add`, `/vehicles/:id` | M09 |

---

## 10. Co Uległo Zmianie Względem V3

### 10.1 Efento zostało zastąpione przez UbiBot

V3 opisywała Efento NB-IoT jako docelowy sprzęt i `efento-*` jako główny pipeline. V4 opisuje UbiBot jako aktywną integrację:

- aktywna funkcja: `ubibot-webhook`,
- aktywna tabela mapowania: `ubibot_device_map`,
- aktywne źródło pomiarów: `source='ubibot_webhook'`,
- UbiBot zapisuje do `temperature_logs`,
- Flutter M02 nadal czyta te same read modele.

W repo nadal istnieją funkcje `efento-*`, migracje `efento_*`, dokumenty i archiwa. To jest materiał historyczny i potencjalny zakres późniejszego porządkowania, ale danych historycznych HACCP nie wolno usuwać bez osobnej decyzji.

### 10.2 Rozszerzono system logowania

V3 opisywała prostszy model PIN/kiosk. Aktualny stan zawiera:

- `/web-login` jako start web i recovery native,
- Device Pairing,
- `kiosk_bindings` i `kiosk_challenges`,
- `kiosk-auth`,
- refresh token kiosku,
- fallback credentials jako element migracyjny,
- ukrycie recovery na web i rozdzielone komunikaty błędów.

### 10.3 Dodano moduł M09

Aktualny produkt obejmuje samochody służbowe i compliance floty. M09 ma własne ekrany, repository, providery, RPC i integrację raportową z M06.

### 10.4 Rozbudowano M08

M08 nie jest już tylko ustawieniami podstawowymi. Obecnie obejmuje:

- branding,
- produkty venue-only,
- pomieszczenia,
- firmy odpadowe,
- progi alarmowe,
- e-mail/SMS alarmów,
- e-mail raportów miesięcznych,
- dark/light mode,
- zarządzanie kioskami.

### 10.5 Raportowanie stało się pełnym modułem operacyjnym

M06 obsługuje preview, cache, archiwum, status Drive, raporty miesięczne e-mail, snapshot M09 i regułę temperatur 2 razy dziennie.

### 10.6 Zmieniono semantykę dashboard badge'y

Badge oznacza alert lub rzecz wymagającą uwagi, nie aktywność. To istotna zmiana UX, bo redukuje fałszywe poczucie pilności.

### 10.7 Dodano light mode

Aplikacja działa w dark mode i light mode. Light mode jest wyborem użytkownika i obejmuje ekrany M01-M09 oraz wspólne widgety.

### 10.8 Doprecyzowano bezpieczeństwo danych

Po security sprintach i RLS hardeningu dokumentacja V4 musi mocniej akcentować:

- RLS,
- venue scoping,
- RPC dla operacji wrażliwych,
- brak sekretów w kliencie,
- Drive upload po stronie Edge Function,
- auth hook i kiosk session model.

---

## 11. Obszary Do Późniejszego Sprzątania

Ten rozdział nie jest planem usuwania. To lista miejsc, które warto przejrzeć w kolejnym zadaniu porządkowym.

### 11.1 Legacy Efento

W repo znajdują się nadal:

- `supabase/functions/efento-webhook`,
- `supabase/functions/efento-worker`,
- `supabase/functions/efento-backfill`,
- `supabase/functions/efento-scheduler`,
- `supabase/functions/efento-measurements-proxy`,
- `supabase/functions/efento-measurements-mock`,
- `supabase/functions/_shared/efento_*`,
- migracje `20260305...efento...`, `20260306...efento...`,
- katalogi `directives/25_Efento_Integration_Implementation_Plan`,
- katalogi `directives/26_Efento_10min_Sync_Implementation_Plan`,
- archiwalne materiały `docs/archive/2026-03-07-efento-working-materials`.

Rekomendacja na później: rozdzielić, co jest historycznym audytem do zachowania, co jest rollbackiem do zachowania tymczasowo, a co jest martwym kodem lub nieaktualną dokumentacją.

### 11.2 Niespójne nazwy w dokumentacji

`supabase.md` nadal w wielu miejscach opisuje Efento jako runtime ingest, mimo że nowsza architektura i changelog wskazują UbiBot jako aktualny przepływ. `directives/00_Architecture_Master_Plan.md` też zawiera mieszane sformułowania: mówi o UbiBot jako aktywnym sensor integration, ale część punktów nadal nazywa granicę "Efento".

Rekomendacja: w kolejnym zadaniu ujednolicić nazewnictwo na:

- produktowo: UbiBot,
- historycznie: Efento legacy,
- technicznie: `temperature_logs` jako stabilny kontrakt read-side.

### 11.3 Historyczne pliki SQL w root

W katalogu głównym są stare pliki SQL, np. `18_seed_monitoring.sql`, `26_fix_sensor_rls.sql`, `27_fix_rls_anon.sql`, `35_fix_haccp_logs_schema.sql`. Część może być historyczna, część diagnostyczna, część potencjalnie niebezpieczna.

Rekomendacja: nie usuwać automatycznie. Najpierw sklasyfikować jako:

- zastosowane migracje,
- diagnostyka lokalna,
- seed/test data,
- niebezpieczne legacy,
- kandydaci do archiwizacji.

### 11.4 Dokumenty projektowe V3 i stare plany

Stara specyfikacja V3, dokumenty Antigravity, stare plany sprintów i archiwa Efento nie odzwierciedlają aktualnego produktu. Nadal mogą być wartościowe jako historia decyzji, ale nie powinny być pierwszym źródłem prawdy.

Rekomendacja: dodać indeks dokumentacji, który wskazuje:

- aktualne SoT,
- dokumenty archiwalne,
- dokumenty operacyjne,
- dokumenty marketingowe.

### 11.5 Fallback credentials w logowaniu

`nowe_logowanie.md` wskazuje, że stary fallback credentials nadal istnieje jako mechanizm migracyjny. To nie jest błąd samo w sobie, ale jest obszarem do uporządkowania, gdy Device Pairing będzie stabilny.

Rekomendacja: osobny task decyzyjny, czy fallback zostaje, jest ograniczany, czy usuwany po migracji floty tabletów.

### 11.6 Wygenerowane i tymczasowe pliki

W repo są pliki potencjalnie tymczasowe lub narzędziowe, np. `.codex_color_matches.txt`, `.codex_color_table.txt`, `.codex_make_color_table.ps1`, `.tmp_flutter_test_full.log`, `robocopy_dryrun.log`, `playwright-report`, `test-results`, `build`, `node_modules`.

Rekomendacja: sprawdzić, które powinny być w `.gitignore`, które są lokalne, a które przypadkowo trafiły do worktree.

### 11.7 Nieaktualne lub mylące nazwy

W aktualnych źródłach pojawiają się historyczne mapowania:

- `profiles` -> `employees`,
- `measurements/devices` -> `temperature_logs/sensors`,
- `settings_repository.dart` -> `venue_repository.dart`,
- nested routing/ShellRoute -> aktualny routing jest płaski,
- `form_id` typu `meat_roasting_daily` jako legacy.

Rekomendacja: spisać mapę legacy nazw i zdecydować, co zostaje dla kompatybilności, a co może zostać usunięte lub przemianowane.

---

## 12. Aktualne Źródła Prawdy

| Obszar | Źródło |
|:--|:--|
| Architektura i moduły | `directives/00_Architecture_Master_Plan.md` |
| UI/UX | `UI_description.md` |
| Historia zmian | `changelog.md` |
| Kontrakty Supabase | `supabase.md`, `supabase/migrations/*` |
| Aktualne logowanie | `nowe_logowanie.md` |
| Legacy logowania | `Logowanie.md` |
| UbiBot | `directives/34_UbiBot_Integration_Implementation_Plan/*`, `supabase/functions/ubibot-webhook/*` |
| Kod aplikacji | `lib/core`, `lib/features/*` |
| Edge Functions | `supabase/functions/*` |

---

## 13. Kryteria Gotowości Marketingowej Dokumentacji

Ten dokument może być używany jako baza do:

- landing page produktu,
- prezentacji handlowej,
- briefu dla grafika lub copywritera,
- opisu funkcji w ofercie,
- rozmowy z klientem gastronomicznym,
- planu porządkowania dokumentacji technicznej.

Przed publikacją publiczną warto przygotować krótsze warianty:

- one-pager dla właściciela restauracji,
- karta modułów M01-M09,
- opis bezpieczeństwa i zgodności,
- opis integracji UbiBot,
- demo script: od startu tabletu do raportu Sanepid.

---

## 14. Podsumowanie

HACCP Pilot V4 to system, który łączy kioskowy workflow pracowników, monitoring temperatur UbiBot, checklisty GHP/GMP, odpady BDO, raporty PDF, HR, ustawienia lokalu i compliance floty w jednej aplikacji. Największą wartością produktu jest połączenie prostoty codziennej obsługi z rygorem danych wymaganym przez HACCP.

Produktowo komunikujemy go jako cyfrowy asystent bezpieczeństwa żywności dla restauracji: mniej papieru, szybsze alarmy, lepsza rozliczalność i dokumentacja gotowa do kontroli.
