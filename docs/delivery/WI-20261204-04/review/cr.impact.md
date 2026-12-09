# Impact: cr (scoped to tools/art and .gitignore)

No caller outside tools/art: `grep -rn "tools/art\|check_sprites" src` finds nothing. The tools read role folders under art/ and public/art/sprites and the pinned example sheet; they are run by hand or by the batch helper, never imported.
