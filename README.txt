PARKIFY — updated demo project

1) Extract this folder.
2) Open the PARKIFY folder in VS Code.
3) Open index.html with Live Server.

Stack: HTML, CSS, JavaScript.

What changed:
- Parking cards now use Google Maps Place IDs for the real map pin/listing.
- The map page uses the same verified parking listings.
- The homepage car animation is a top-down SVG car on a straight lane, turns into the marked bay, pauses for about 2 seconds, then exits.
- Parking Admin registration now asks for a parking name and address and adds that parking to the admin's demo panel.
- Booking validates the date and stores a demo reservation.
- Old demo parking data is migrated once to the new verified-place list.

Important:
- Accounts, bookings and admin data are stored only in this browser's localStorage.
- Booking is a demo action and does not reserve a real parking space.
- Live occupancy and current tariffs are not connected. Verify fees and access rules at the location.
- Google Maps requires an internet connection to load map cards.
- Never enter real passwords into this demo.

Super Admin demo login:
Email: admin@parkify.demo
Password: parkify123
