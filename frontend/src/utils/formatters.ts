/*
 * Copyright (c) 2026 Averion
 * Email: security@averion.id
 * 
 * PROPRIETARY LICENSE
 * 
 * This software is the confidential and proprietary information of Averion.
 * Unauthorized reproduction, distribution, or modification of this source code
 * is strictly prohibited.
 * 
 * WARNING: Modifying this source code without permission is a criminal offense.
 */

import { locale } from "@/i18n";

/** Format rupiah; pemisah ribuan mengikuti bahasa yang dipilih (Rp 15.000 / Rp 15,000). */
export const formatCurrency = (value: number): string => {
  return "Rp " + Math.round(value).toLocaleString(locale());
};
