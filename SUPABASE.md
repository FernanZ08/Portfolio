# Shared image gallery setup

GitHub Pages is static, so images and edits need a shared storage service. This site uses Supabase; visitors can read the gallery, while only signed-in users can edit it.

1. Create a Supabase project on the free plan.
2. In the Supabase SQL Editor, run the contents of `supabase-setup.sql`. If the gallery is already configured, run the updated script again to add the description and category columns and create the categories table.
3. In **Authentication → Settings**, disable new user sign-ups. Create your own account from **Authentication → Users**.
4. In **Project Settings → API**, copy the project URL and the publishable key. In `index.html`, replace `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` with those values. Do not use or publish the `service_role` key.
5. Publish the updated site. Visitors see only the sign-in form inside the editor panel; sign in through **Gestisci immagini** to manage the gallery. Each work can have a custom number, a description, and a category. Numbers are unique within each category, so different categories can reuse the same number. The default **Serie numerata** and **Studio** categories can be renamed; add custom categories from the editor. A custom category can only be deleted when no works use it. Leave the number blank to assign the next one. When signed in, open an image and use **Modifica immagine** to jump to its editor.

The first sign-in checks for edits saved in the current browser's old local gallery and offers to import them. If none are found, it initializes the shared gallery from the works listed in `index.html`. Upload one or multiple JPG, PNG, WebP, or GIF images at a time, up to 50 MB per image. Batch uploads use each filename as the title and assign sequential numbers automatically; the selected category and description apply to every image in the batch. Supabase also enforces a project-wide upload size limit; increase it in the project's Storage settings or the plan limit may still reject files above that size.
