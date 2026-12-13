#!/bin/sh
# Renders the link preview images (1200x630) and the touch icon with headless Chrome. macOS only.
cd "$(dirname "$0")/.." || exit 1
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot() { "$CHROME" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size="$2" --screenshot="$1" "file://$PWD/$3" 2>/dev/null; }
page() { # lang dir headline subline
cat > .share.html <<HTML
<!doctype html><html lang="$1" dir="$2"><meta charset="utf-8">
<body style="margin:0;width:1200px;height:630px;overflow:hidden;background:#1b1d21;color:#fff;font-family:system-ui,Tahoma,sans-serif">
<div style="padding:64px 72px">
<div dir="ltr" style="font-size:46px;font-weight:900;text-align:start">MyFirst<span style="background:#f2a900;color:#1b1d21;border-radius:10px;padding:0 14px;margin-left:6px">Car</span></div>
<div style="font-size:68px;font-weight:800;line-height:1.35;margin-top:44px">$3</div>
<div style="font-size:32px;color:#b9bcc4;margin-top:20px">$4</div>
</div>
<img src="public/favicon.svg" style="position:absolute;bottom:40px;inset-inline-end:72px;width:150px">
<div style="position:absolute;bottom:0;left:0;right:0;height:16px;background:#f2a900"></div>
HTML
shot .share.png 1200,630 .share.html
sips -s format jpeg -s formatOptions 88 .share.png --out "public/og-$1.jpg" >/dev/null
}
page en ltr "Your first car,<br>chosen safely." "Safe used cars for new drivers · Europe &amp; US · Free"
page de ltr "Dein erstes Auto,<br>sicher gewählt." "Sichere Gebrauchtwagen für Fahranfänger · Europa &amp; USA · Kostenlos"
page fr ltr "Ta première voiture,<br>choisie en sécurité." "Occasions sûres pour jeunes conducteurs · Europe &amp; USA · Gratuit"
page es ltr "Tu primer coche,<br>elegido con seguridad." "Segunda mano segura para noveles · Europa y EE. UU. · Gratis"
page fi ltr "Ensimmäinen autosi,<br>turvallisesti." "Turvalliset käytetyt autot uusille kuljettajille · Eurooppa ja USA · Maksuton"
page fa rtl "اولین ماشینت را<br>امن انتخاب کن." "ماشین دست دوم برای راننده‌ی تازه‌کار · اروپا و آمریکا · رایگان"
echo '<body style="margin:0"><img src="public/favicon.svg" style="display:block;width:100vw">' > .share.html
shot .share.png 500,500 .share.html
sips -z 180 180 .share.png --out public/apple-touch-icon.png >/dev/null
rm .share.html .share.png
