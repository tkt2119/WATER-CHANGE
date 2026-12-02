# Medicine Aquarium — Cabinet + Dropdown Patch

Run locally:

```bash
cd medicine-aquarium-cabinet-dropdown
corepack pnpm install
corepack pnpm dev
```

What changed in this patch:

- The app now has two pages: **Aquarium** and **Medicine Cabinet**.
- Each uploaded GLB fish is pre-assigned to a starter medication from the visible top of the Merck Manual Professional generic/brand drug-name list.
- The medication setup form now has a searchable typeahead/datalist dropdown for generic and brand names.
- The tank is larger.
- Fish default to **soft swim** with more visible movement around the tank.
- The pill-bottle shake sound plays right before the pill enters the tank.
- Crunch still plays when the fish eats the pill.
- The fish glows after eating.
- Ambient aquarium sound remains auto-on after the first browser interaction.

Important medical-data note:

This is a prototype reminder/visualization interface, not medical advice. The included drug list is a small starter seed, not a complete Merck/Elsevier dataset and not a clinical interaction checker. Side effects, contraindications, drug-drug interactions, and recreational-substance warnings should be added only from properly licensed or open official sources.
