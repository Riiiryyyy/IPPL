import { useSyncExternalStore } from 'react';
import { en, type MessageKey } from './en';
import { id } from './id';
import { dataPairs } from './data';

export type Lang = 'en' | 'id';
export type { MessageKey };

const STORAGE_KEY = 'averion_lang';
const dictionaries: Record<Lang, Record<MessageKey, string>> = { en, id };

function detectLang(): Lang {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'en' || saved === 'id') return saved;
    } catch {
        /* localStorage tidak tersedia */
    }
    return 'en';
}

let current: Lang = detectLang();
if (typeof document !== 'undefined') document.documentElement.lang = current;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const getLang = (): Lang => current;

export function setLang(lang: Lang): void {
    if (lang === current) return;
    current = lang;
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        /* abaikan */
    }
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
    listeners.forEach((listener) => listener());
}

/** Ambil teks antarmuka untuk bahasa yang sedang aktif. Placeholder: {nama}. */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
    const text = dictionaries[current][key] ?? dictionaries.en[key] ?? key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));
}

/** Kode locale untuk tanggal dan angka sesuai bahasa aktif. */
export const locale = (): string => (current === 'id' ? 'id-ID' : 'en-US');

const byEnglish = new Map<string, string>(dataPairs.map(([e, i]) => [e, i]));
const byIndonesian = new Map<string, string>(dataPairs.map(([e, i]) => [i, e]));

/**
 * Terjemahkan teks data bawaan (nama kategori, ukuran, deskripsi menu contoh).
 * Teks yang diketik sendiri oleh pengguna tidak dikenali dan tampil apa adanya.
 */
export function tr(text: string | null | undefined): string {
    if (!text) return '';
    const tableMatch = /^(?:Table|Meja) (\d+)$/.exec(text);
    if (tableMatch) return `${current === 'id' ? 'Meja' : 'Table'} ${tableMatch[1]}`;
    return (current === 'id' ? byEnglish.get(text) : byIndonesian.get(text)) ?? text;
}

/**
 * Label untuk nilai status/tipe dari data (mis. "dine_in", "paid"). Kunci kamus berbentuk
 * `grup.nilai`; nilai yang tidak dikenal ditampilkan apa adanya.
 */
export function lbl(group: 'ot' | 'pm' | 'st', value: string | null | undefined): string {
    if (!value) return '';
    const key = `${group}.${value.toLowerCase().replace(/[_\s]+/g, '-')}`;
    return (dictionaries[current] as Record<string, string>)[key] ?? value;
}

/** Nama peran dari server (mis. "TenantOwner") dalam bahasa aktif. */
export function roleLabel(role?: string | null): string {
    if (!role) return '';
    const key = `role.${role.toLowerCase()}` as MessageKey;
    return dictionaries[current][key] ?? role;
}

export function useI18n() {
    const lang = useSyncExternalStore(subscribe, getLang, getLang);
    return { lang, setLang, t, tr, roleLabel, locale: locale() };
}
