# Heap of Hope · 希望小镇

[Visit the site](https://heapofhope.github.io/)

Static GitHub Pages site. Edit `index.html` for sections, `town.css` for layout and `town.js` for hash navigation, local clock and wind chimes. Deploy from the root of main.

Local hours: dawn 05–08, day 08–17, sunset 17–19, night 19–05. The time picker remembers a manual override on the device. `coast.jpg` is sunset.

## Living coast

The optional canvas layer in seaside.js projects the original 1672 × 941 scene into the current object-fit crop. Cat portraits are 256 × 256 patches anchored at (1132, 380). Keep those anchors aligned when replacing art. The scene picker and weather and quality controls store preferences locally. Automatic quality respects reduced motion, uses low on small screens and medium elsewhere. Sound starts only after interaction. No weather API or location access is used.
