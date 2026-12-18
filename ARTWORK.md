# Portfolio illustrations

Grant supplied the die photograph and the SIW field plot. CircuitikZ produced the OTA and Chebyshev filter schematics. The built-in image generator created the remaining illustrations, including the apparent stress plot. These illustrations should not be used as fabrication drawings or evidence of measured results.

## [ota-comparator.webp](public/images/ota-comparator.webp)

The [CircuitikZ source](schematics/ota-comparator.tex) depicts a generic five-transistor OTA with an NMOS differential pair, a PMOS current mirror and a tail current source. The schematic omits the high-voltage comparator’s additional circuitry.

## [chebyshev-filter.webp](public/images/chebyshev-filter.webp)

The [CircuitikZ source](schematics/chebyshev-filter.tex) shows two cascaded second-order multiple-feedback stages. Ideal switches illustrate charge transfer on two non-overlapping clock phases. The stages use different capacitor ratios. The drawing omits component values, bias circuits and supply connections.

## Regenerating the schematics

Run these commands from the project root with TeX Live, Poppler and WebP installed. The site build uses the saved 7:4 images directly.

```sh
work=$(mktemp -d)
for name in ota-comparator chebyshev-filter; do
  pdflatex -no-shell-escape -halt-on-error -output-directory="$work" "schematics/$name.tex" &&
    pdftocairo -singlefile -png -scale-to-x 2100 -scale-to-y 1200 "$work/$name.pdf" "$work/$name" &&
    cwebp -lossless -m 6 "$work/$name.png" -o "public/images/$name.webp"
done
```

## [die.webp](public/images/die.webp) and [die-photo.webp](public/images/die-photo.webp)

The first homepage drawing is based on Grant’s original `public/images/chip.jpg`. The RF project uses a reduced, metadata-free WebP copy of the same photograph for illustration. The camera original stays out of Git and the production build.

The built-in generator used the photograph as a reference with this prompt for the homepage drawing.

Transform this photograph of a bare rectangular integrated circuit die into a faithful, sophisticated, high-detail cobalt-blue technical ink axonometric engineering plate, isolated on pure WHITE. Landscape 3:2 composition. Shallow elevated three-quarter view looking down, rotated so the front edge rises gently towards the right, with the surface fully readable. Thin beveled silicon die slab with narrow hatched blue sidewalls. Match and preserve the photo’s particular layout and relative locations of bond pads, octagonal spirals, vias and routed interconnects as closely as possible. Retain the distinctive large octagonal spirals, the groups of four little octagonal pads and fine meandering traces. An unpackaged bare chip, absolutely no pins, no PCB, no external components or wires and no package. Bold royal blue outer contour, navy ink for darks, intricate fine azure hatching, white faces and sparse light powder blue wash. Luminous, clean vintage technical pen schematic with tracing-like precision and white negative space. High contrast but plenty of white, keep regular detail sharp when reduced. Fit the complete die corner to corner filling the width with 5 percent margin in frame, no clipping. Pure white background, no grid, no labels, no text, no external leaders, no shadows or reflections, no other objects.

## [rfid.webp](public/images/rfid.webp)

The built-in generator used this prompt for the RFID project cover.

A premium photographic editorial cover illustration for a radio-frequency electronics engineering portfolio, horizontal 16:9. Studio macro photograph of a single passive UHF RFID inlay with a dark tiny rectangular chip at the very center of a crisp mirrored pair of meandering aluminum antenna traces on a smooth translucent frosted flat adhesive label. Refined minimal pale icy-blue-gray seamless background, silver and deep steel blue metallic highlights, very slight soft shadows. The flat thin rectangular tag is seen in perspective from above at a three-quarter angle, going diagonally from lower left to upper right across the frame. Close-up, fill almost the entire frame with the inlay. Distinctive symmetric angular UHF RFID antenna design narrowing to the tiny bare tag chip in the middle, thin clear carrier film around it, precise etched edges, photorealistic texture, understated and sophisticated. Restrained realistic product photography, clean lighting, everything sharp near center with subtly softened edges. Just one simple translucent adhesive label with an embedded antenna. No other items, no hands, no barcode, no words, no numbers, no overlay, no logos, no glowing effects, no neon, no graphics.

## [controller.webp](archives/illustrations/controller.webp) (archived)

Landscape 3:2. A strikingly precise, highly detailed cobalt-blue linework isometric CAD drawing of an EXPLODED EMBEDDED ELECTRONICS MODULE isolated on pure white paper. Wide landscape image, the entire assembly floats in the center, no extra background. Three parallel stacked rectangular printed circuit boards in three-quarter axonometric perspective, separated vertically in a precision exploded view, upper surfaces visible. Boards wide, about 2.5:1 width to depth, oriented with front long edges going diagonally down to the right, receding short edges going up to the right. Beautifully intricate TOP mainboard is the hero: large central square black-blue integrated processor with many pins, fine precisely routed angular traces, 4 corner mounting holes, a dense row of female headers, cylinders for capacitors, tiny resistors, a clear metal USB connector and an ethernet port, connector pins and chips. Two thinner lower interface boards with visible components. A few long parallel fine dashed vertical construction lines between corner holes. A few detached tiny machine screws suspended above and hexagonal spacers in the gaps between the boards. Separated just enough to see between planes, but keep the overall stack broad and compact in height. Width should exceed total height. Fully in frame with a small white margin all around. Style of vintage engineering manual etched with modern clean crisp intricate sapphire blue technical pen on white, dark royal navy ink for closest outlines and deep shadows, delicate blue fine hatching, mid blue traces, rare subtle pale blue tints on some white faces, no solid large dark areas. Deliberate bold blue line weight with lighter interior fine detail. Strong 3D dimension and high contrast. Pure white background, no ground, no cast shadow. No words, no numbers, no labels, no logos, no border, no watermark, no charts, no drafting grid.

## [gearbox.webp](archives/illustrations/gearbox.webp) (archived)

Create a beautiful technical illustration for the hero of an engineering portfolio, a single isolated object on a perfectly PURE WHITE (#FFFFFF) paper background. Horizontal landscape 3:2 canvas. A sophisticated, extremely detailed isometric exploded CAD engineering drawing of a compact precision planetary reduction gearbox, opened apart axially in midair from lower left foreground to upper right. Main subject fills the canvas with 6% margin all around. Leftmost part is an output shaft with keyway and concentric bearing and a broad bolted, machined circular front flange. Middle is a round open carrier with three toothed spur planet gears around a sun gear, exposed meshing teeth and pin shafts. Rightmost part is a strong cylindrical industrial housing with an internal ring gear, recessed bolt holes, finned ribs and mounting tabs. The assembly is aligned along a single diagonal axis at about 23 degrees, foreshortened three-quarter viewpoint from above, looking into the open ends facing left. A few detached bolts and fine dashed center lines, extension lines and leader marks like a real mechanical drafting plate. Very precise, beautifully weighted fine inked BLUE vector lines, cobalt blue outlines ranging from deep indigo navy on near edges to mid royal blue and pale periwinkle intricate hatching in the recesses. Paper-white faces, sparing translucent light powder blue plane tint and blue crosshatch for shadow on downward faces, high contrast depth and legibility. Purely blue ink on white. This should look like a museum-quality machine design manual illustration, crisp, minimalist and refined. No lettering, no numbers, no labels, no text, no arrows, no logo, no border, no page frame, no watermark, no ground shadow, no gradient in the background, no drafting grid, no sky. Everything fully in frame.

## [drive.webp](public/images/drive.webp)

Landscape 3:2 photograph for an engineering project case study, no text. Close-up, visually compelling industrial design editorial photograph of a precision machined steel planetary gearhead assembly at a three-quarter angle, on a deep slate blue-gray matte studio surface. Compact cylindrical brushed gunmetal dark aluminum outer housing, front circular face open to reveal small interlocking silver precision steel gears with crisply machined metal teeth clustered around a central gear, axle protruding slightly; it rests on its side, facing the viewer and a little to the left. The main assembly fills the frame and continues beyond the bottom right edge. Beautiful satin metallic highlights with restrained cool blue reflections on silver metal, raking soft light from the top left, subtle shadow, detailed, tactile, accessory-free. Tasteful premium shallow depth of field, photographic realism, authentic engineering product photography. Clean and simple composition. No words, no logos, no watermark, no annotations, no people.

## [structure.webp](public/images/structure.webp)

Landscape 3:2 editorial cover for a structural engineering project. A beautiful very crisp engineering simulation visualization of a curved filleted lightweight topology-optimized triangular aluminum suspension bracket with three bored circular mounting lugs, against a light cool gray-white seamless solid background. One central mechanical part with subtle ambient occlusion, shown in isometric three-quarter top view angled diagonally from lower left to upper right with the entire part visible. The surface of the part is a realistic finite-element-analysis stress heatmap over a fine dark triangular FEM mesh with a beautiful blue to cyan and teal to yellow and just one small red-orange stress concentration near a hole. Predominantly saturated cobalt and sky blue. Soft contact shadow. Technically precise 3D solver output, hero product lighting, polished, bold, minimal. No visible text, no annotations, no legends, no numbers, no extraneous graphics, no border or interface.

## [circuit.webp](public/images/circuit.webp)

Horizontal 3:2 photographic engineering project cover. Beautiful close-up macro editorial photograph of a matte midnight blue custom electronic sensor printed circuit board placed diagonally across the composition. A central square black microcontroller with silver pins, intricate pale blue copper traces and dozens of tiny well spaced beige and silver surface-mount resistors, a few gold plated vias and a white connector at the edge, 2 tiny warm amber status LEDs. Viewed from diagonally above. Board fills the frame with selective focus on central chip, natural softly blurred dark workbench background at top. Premium product photography with clean controlled cool side lighting, gorgeous reflections, editorial precision, realistic, technical but minimalist. No lettering or words, no logo, no overlay, no human hands.
