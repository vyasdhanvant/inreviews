"""NGO Darpan public search scraper. Output: JSON for later DB import.
Usage: python ngodarpan_scraper.py --state "Uttar Pradesh" --pages 5"""
import requests, json, time, argparse
from bs4 import BeautifulSoup

BASE = "https://ngodarpan.gov.in"
SEARCH = f"{BASE}/index.php/search/"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "en-US,en;q=0.5"}

def search(state=None, page=1):
    r = requests.get(SEARCH, params={"searchngo": "", "state": state or "", "page": page},
                     headers=HEADERS, timeout=30)
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "lxml")
    table = soup.find("table")
    if not table: return []
    out = []
    for row in table.find_all("tr")[1:]:
        c = row.find_all("td")
        if len(c) >= 4:
            out.append({"name": c[0].get_text(strip=True), "darpan_id": c[1].get_text(strip=True),
                        "state": c[2].get_text(strip=True), "sector": c[3].get_text(strip=True),
                        "source": "NGO_DARPAN", "scraped_at": time.strftime("%Y-%m-%d %H:%M:%S")})
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--state"); ap.add_argument("--pages", type=int, default=5)
    ap.add_argument("--output", default="ngodarpan_data.json")
    a = ap.parse_args()
    all_ngos = []
    for p in range(1, a.pages + 1):
        print(f"Page {p}...")
        try:
            rows = search(a.state, p)
            if not rows: break
            all_ngos.extend(rows); time.sleep(2)
        except Exception as e:
            print(f"Error: {e}"); time.sleep(5)
    json.dump(all_ngos, open(a.output, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"Saved {len(all_ngos)} NGOs to {a.output}")
