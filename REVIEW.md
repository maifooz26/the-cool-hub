# The Cool Hub

Open index.html with its adjacent files, or open The-Cool-Hub.html for the standalone local review version. No install or build server is needed. The embedded map and WhatsApp require internet access.

## Files

- Keep index.html, style.css, app.js, ac.js, airflow.js, mechanics.js, service-motion.js and three.min.js together with brand.svg, favicon.svg, manrope.woff2, cooling.jpg, faults.jpg, about.jpg and ac-wall-angled.jpg.
- The-Cool-Hub.html embeds the site assets for a one-file local preview. The-Cool-Hub.zip contains the editable source and these assets. Rebuild both after source changes.
- Desktop-preview.jpg and Mobile-preview.jpg are review screenshots. Contact-preview.jpg and Form-preview.jpg show the contact and booking screens.
- Image drafts and earlier AC placement experiments have been removed. The current room image is ac-wall-angled.jpg.
- Publish to a new GitHub owner only after the matching GitHub account is authorized and the target repository is available.

## Editing

- index.html contains the ordered service list. Each title appears below its photo. The corresponding short description is displayed by app.js inside the repair dialog.
- The first six photos use cooling.jpg, followed by six in faults.jpg. Each sheet contains 512-pixel square photos arranged three across. Changing the order or imagery also requires updating the object positions in service-motion.js and mechanics.js.
- ac-wall-angled.jpg includes the installed unit and badge. The white casing is continuous. The live SVG in index.html provides the backlit digits, positioned by .display in style.css. The Three.js blade, shadow and airflow in ac.js share a hinge and curved blade profile. Keep the original 2:1 crop when replacing the room, and recalibrate the vent and display if their positions change.
- The SVG readout follows the 16–30°C preview controls in app.js. The default is 20°C. The fan button stops the flow and leaves the vent open. These controls only change the preview.
- brand.svg is the frameless vector version of the supplied artwork. Menu links should stay dark on both the header gradient and the white mobile menu.
- airflow.js projects the scrolling fan and particles into a decorative canvas. Motion respects the system preference for reduced motion.
- style.css controls the responsive layouts and gradients. Keep the Three.js and font licenses with the website.

## Review checklist

1. Scroll in both directions and verify that titles stay readable while particles move.
2. On desktop, hover over the left or right side of the gallery. Move to the centre or leave the gallery to stop. On a touchscreen, swipe sideways. Test the progress marks and keyboard arrow keys too. Check the moving object on the focused photo.
3. Select a centre or side photo. Confirm its title and description in the form and switch the AC problem to verify the summary changes.
4. Check empty and invalid fields. For test bookings use synthetic details. WhatsApp opens a prefilled enquiry and the customer still has to send it.
5. Review the mobile menu, FAQs, map and return-to-top link. Confirm the map pin with the owner before public release. Check that the shared contact number appears once and both actions point to that number.

The standalone HTML and ZIP are generated snapshots. Update the editable sources before rebuilding. Publication requires separate approval.

## Hero asset

The built-in imagegen tool edited the original room in two passes. The final image was exported to ac-wall-angled.jpg at 1774 × 887. The prompts are recorded here for future edits.

1. Edit this wide interior photograph in two precise ways. First remove the small black temperature screen from the front of the AC and seamlessly restore the same smooth continuous ivory white plastic with absolutely NO screen, rectangle, numbers, lights or indentation. Keep the tiny metallic manufacturer lettering "The Cool Hub" on the middle of the casing exactly. Second move the whole AC and its wall shadow slightly higher by 50 pixels up, about one quarter of the AC height, leaving some wall above. The top-right of the unit should be approximately 90px from the top of the image. Keep its existing horizontal location, size, perspective, open dark air vent at bottom and white angled flap. Keep the same room, natural daylight, shadows, furnishings, composition, photographic quality and wide 2:1 crop unchanged.
2. Precise photorealistic edit. Change ONLY the angle of the air conditioner to match the room perspective a little better. Lift the RIGHT end of the AC slightly and keep the LEFT end exactly where it is. Top left corner stays at x 855 y 120, top right corner rises to x 1345 y 69. A subtle counter-clockwise rotation of an additional 2.3 degrees about the left end, resulting in top edge sloping 5.8 degrees UP toward the right. Maintain believable contact shadow, size, same open vent flap, small silver "The Cool Hub" badge on the center and seamless ivory white casing without any black screen or temperature digits. Keep everything else in this apartment interior exactly intact, same camera, crop 2:1 wide.
