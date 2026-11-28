# Engineer Task - Bill of Material Formula CRUD

## Goal

Build a working CRUD for a Bill of Material **formula** and connect it end to end:

Angular screen -> Express API -> local MongoDB.

A formula says "to make these **products** you consume these **materials**".
Example: product `CAKE-01` x 1 is made from material `FLOUR` x 0.5 kg and `EGG` x 3 pcs.

Read `README.md` first and make sure both apps and MongoDB run.

## Rules

- Do not change `docs/`. Everything else may be edited or extended.
- You may add npm packages if you can justify them. Prefer none.
- Follow the conventions listed in `README.md`.
- Commit in small steps with clear messages if you use git.
- Take notes of any assumption you make and write them at the end of this file.

## Part B - Backend (`backend/`)

Test every step with an HTTP client before you go to the next one.
Request and response shapes are in `API_CONTRACT.md`.

| Step | File | What to do |
|---|---|---|
| B1 | `config/db.js`, `app.local.js` | Connect Mongoose to `MONGO_URI`. Start the server only after the connection works. `/status` must show `mongo: "connected"`. |
| B2 | `Core/models/formula.js` | Define the schema and model described in the file comments. |
| B3 | `Core/functions/bill_of_material.js`, `Core/controllers/bill_of_material.js` | Write the business logic and the HTTP handlers for the four actions. |
| B4 | `Core/routes/bill_of_material.js` | Map each action to its handler. |
| B5 | `Core/index.js` | Register the router under `/bill-of-material`. |

Backend requirements:

1. `create-formula` generates a unique `formula_number` (for example `FRM-202611-0001`)
   per `company_id` and `site`. The client never sends it.
2. `create-formula` rejects an empty description, an empty products list, an empty
   materials list, a missing sku, and a qty that is not greater than 0.
3. `get-formula-list` supports partial, case-insensitive search on `formula_number` and
   `description`, paging with `skip` and `limit`, newest first, and returns `total`.
4. `get-formula-list` never returns deleted formulas (`status: 0`).
5. `update-formula` changes only allowed fields: `description`, `remark`, `pic`,
   `products`, `materials`, `status`. Reject any other field.
6. Delete is a soft delete: `update-formula` with `update: { status: 0 }`.
   The record stays in MongoDB.
7. Searching text must not break on regex characters such as `(` or `*`.
8. Unknown errors return `statusCode: 0` with a readable message, never a stack trace.

## Part C - Frontend (`frontend/`)

| Step | File | What to do |
|---|---|---|
| C1 | `OMS/bill-of-material/bill-of-material.service.ts` | One method per backend action, all HTTP POST. |
| C2 | `OMS/bill-of-material/bill-of-material.component.ts` | State, form handling and the calls to the service. |
| C3 | `OMS/bill-of-material/bill-of-material.component.html` and `.css` | The list page and the drawer, using Angular Material. |
| C4 | `bill-of-material.module.ts`, `bill-of-material-routing.module.ts`, `app/app-routing.module.ts` | Make the page reachable at `/OMS/bill-of-material`, lazy loaded. |
| C5 | `app/main-config.service.ts` | Add `showSnackBarImage` and `confirmModal` helpers used by the component. |

You can do C5 first because C2 uses it.

Frontend requirements:

1. The list shows time, formula number, description, remark, PIC and an action column
   with detail, edit and delete buttons.
2. Search by formula number and description, with Search and Reset buttons.
3. Paging with previous and next buttons and a "from - to of total" label.
4. A drawer opens for create, edit and detail. Detail is read-only.
5. The drawer has description, remark, an editable products table and an editable
   materials table. Rows can be added and removed. Each row has sku, description,
   qty and uom.
6. Save or Update is disabled until the form is valid: description filled, at least one
   product row and one material row, every row complete, qty greater than 0.
7. Create, edit and delete ask for confirmation first.
8. After success: close the drawer, reload the list, show a success message with the
   formula number. After failure: show the message from the backend and keep the drawer open.
9. When `pic` is needed, use `mainconfig.name`. `company_id` and `site` come from
   `MainConfigService`.

## End-to-end scenario (must pass)

Run this on the real screen with MongoDB connected. Capture a screenshot or a short
recording of each numbered action.

1. Open `http://localhost:4200`. The list is empty. Look at UI_1.png and UI_2.png as reference UI.
2. **Create** a formula
   - description: `Chocolate Cake`
   - products: `CAKE-01`, `Chocolate Cake`, qty 1, uom `pcs`
   - materials: `FLOUR`, `Flour`, qty 0.5, uom `kg` and `EGG`, `Egg`, qty 3, uom `pcs`
   - Result: success message with a generated formula number, and one row in the list.
3. In MongoDB (Compass or `mongosh`) the document exists in the `formula` collection of
   database `bom_test` with `status: 1`.
4. **Detail** the row. All values are shown and nothing is editable.
5. **Edit** the row: change the description to `Chocolate Cake Large`, change `FLOUR` qty
   to 1, add a material `SUGAR`, qty 0.2, uom `kg`. Update.
   - Result: the list shows the new description, and MongoDB shows the new values.
6. **Search** by `large` (lowercase). The row is found. Search `zzz`, nothing is found.
   Search `(` and the app does not crash.
7. Create nine more formulas (any data). The list pages correctly with limit 10, and the
   pager label is right.
8. **Delete** the first formula and confirm.
   - Result: it disappears from the list, and in MongoDB the document still exists with
     `status: 0`.
9. Cancel the confirmation on another delete. Nothing changes.
10. Try to save with an empty description. The button is disabled.
11. Stop MongoDB and press Save. The UI shows an error message and does not freeze.
    Start MongoDB again.

## Optional extras (only if you finish early)

- Reject duplicate SKU rows inside one formula, on both frontend and backend.
- Add a "Duplicate" action that opens the drawer in create mode with the data of a row.
- Add a backend request log line showing the action and the time it took.

## Hand-in

- The working code in this folder.
- Your notes: assumptions, what you would improve, anything unclear in this document.

## Notes of the engineer

B1 -> Database Startup Behavior: Server Express (app.listen) hanya dijalankan setelah connectDB() berhasil terkoneksi ke MONGO_URI. Jika koneksi awal gagal, aplikasi melakukan process.exit(1) (fail-fast) agar server tidak menerima traffic dalam kondisi tanpa database. Jika MongoDB mati di tengah jalan setelah server hidup (sesuai Skenario E2E #11), Mongoose/controller akan menangkap error dan mengembalikan { statusCode: 0, message } tanpa membuat server crash.

B2 -> Mongoose Schema & Indexing: Secara default Mongoose mengubah nama koleksi menjadi bentuk jamak (`formulas`), sehingga opsi `{ collection: 'formula', versionKey: false }` ditetapkan secara eksplisit agar sesuai dengan Skenario E2E #3 (koleksi `formula` di database `bom_test`). Sub-dokumen `products` dan `materials` menggunakan `{ _id: false }` agar struktur dokumen identik dengan `docs/API_CONTRACT.md`, serta dilengkapi compound unique index `{ company_id: 1, site: 1, formula_type: 1, formula_number: 1 }` untuk mencegah race condition nomor formula ganda.

B3 -> Business Logic, Validation & Regex Safety:
- Generator `formula_number` menggunakan format `FRM-YYYYMM-XXXX` per `company_id` dan `site`, serta tetap menghitung dokumen yang sudah di-soft-delete (`status: 0`) agar nomor urut tidak pernah bentrok dengan unique index.
- Pencarian `formula_number` dan `description` di-sanitasi menggunakan fungsi `escapeRegex()` sebelum dimasukkan ke `$regex` agar karakter khusus seperti `(` atau `*` tidak memicu `RegExp SyntaxError`.
- Pengecekan `mongoose.connection.readyState !== 1` (`ensureDbConnected`) ditambahkan sebelum eksekusi query agar ketika MongoDB dimatikan saat aplikasi berjalan (Skenario E2E #11), API langsung mengembalikan `{ statusCode: 0, message }` tanpa menunggu buffer timeout Mongoose (10 detik).
- Validasi tambahan (Optional Extra #1): Menolak duplikasi SKU (case-insensitive) di dalam array `products` maupun `materials` pada satu formula.

B4 & B5 -> Routing & Request Duration Logging:
- Seluruh aksi (`create-formula`, `get-formula-list`, `get-formula-detail`, `update-formula`) diekspos sebagai endpoint `POST` di bawah prefix `/core/bill-of-material` sesuai konvensi arsitektur project.
- Implementasi Optional Extra #3: Menambahkan middleware pada router `bill_of_material` menggunakan event `res.on('finish')` untuk mencatat nama aksi dan durasi eksekusi request dalam milidetik (`[BOM] action=<action> duration=<ms>ms`).




C5 -> MainConfigService Helpers: `showSnackBarImage` mendukung pesan bertipe `string` maupun `string[]` (sesuai kontrak API) serta memanfaatkan class `.snack-success` dan `.snack-error` yang sudah tersedia di `styles.css`. `confirmModal` dibungkus dalam `Promise.resolve(window.confirm(...))` agar konsisten digunakan dengan `async/await` pada proses Create, Update, dan Delete.

C1 -> BillOfMaterialService Abstraction: Seluruh komunikasi HTTP ke backend `/core/bill-of-material/<action>` dipusatkan di `BillOfMaterialService` menggunakan `API_URL` dari `MainConfigService` dan header `Content-Type: application/json`, sehingga komponen tetap bersih dari ketergantungan langsung pada `HttpClient`.

C2 -> Component State, Reactive Forms & Extras:
- Menggunakan `MatTableDataSource<FormGroup>` untuk baris dinamis `products` dan `materials` agar perubahan per-baris tervalidasi secara reaktif.
- Menyediakan getter `validationError` dan `isFormValid` yang memeriksa kelengkapan field, `qty > 0`, serta menolak duplikasi SKU dalam satu formula di sisi frontend (Optional Extra #1).
- Menambahkan aksi `duplicateFormula(element)` yang membuka drawer dalam mode `create` dengan menyalin data dari baris formula yang dipilih (Optional Extra #2).
- Saat membuka mode `edit` atau `detail`, komponen juga memanggil `getFormulaDetail` untuk menyinkronkan data terbaru dari server.

C3 -> UI Layout & Visual Reference Alignment:
- Tampilan halaman list dan drawer dibangun menggunakan Angular Material (`mat-sidenav`, `mat-table`, `mat-form-field`) dengan skema warna header tabel `#15657d` dan tombol `#09afdf` mengikuti referensi `docs/UI_1.png` dan `docs/UI_2.jpg`.
- Pada mode `detail`, seluruh input di-disable dan tombol `Add Row`, kolom `Action` hapus baris, serta tombol `Create/Update` disembunyikan sehingga formulir sepenuhnya bersifat read-only.

C4 -> Feature Module & Lazy Routing: `BillOfMaterialModule` di-bundle secara terpisah (lazy-loaded chunk) pada path `/OMS/bill-of-material` dengan default redirect dari `''`, sehingga waktu muat awal aplikasi utama tetap ringan dan terisolasi per modul fitur.