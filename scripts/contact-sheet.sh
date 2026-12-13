#!/bin/sh
# Screenshot of every car photo with its id, to check by eye. Usage: scripts/contact-sheet.sh out.png [prefix]
cd "$(dirname "$0")/.." || exit 1
page=".sheet.html"
{
  echo '<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px);font:13px sans-serif">'
  for f in img/"$2"*.jpg; do
    echo "<div><img src=\"$f\" style=\"width:300px;height:180px;object-fit:cover;display:block\">$(basename "$f" .jpg)</div>"
  done
} > "$page"
n=$(ls img/"$2"*.jpg | wc -l)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --screenshot="$1" --window-size=1500,$(( (n + 4) / 5 * 196 )) "file://$PWD/$page" 2>/dev/null
rm "$page"
