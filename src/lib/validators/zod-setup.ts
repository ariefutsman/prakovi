import { z } from "zod";

/*
 * Zod 4 mendeteksi JIT dengan mencoba `Function("")`. CSP situs ini melarang eval, jadi percobaan itu
 * selalu diblokir dan dicatat browser sebagai pelanggaran CSP. Mode jitless mematikan percobaan
 * tersebut; hasil validasi sama persis.
 */
z.config({ jitless: true });
