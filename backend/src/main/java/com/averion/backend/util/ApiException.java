package com.averion.backend.util;

/**
 * Error bisnis dengan kode pesan. Teks pesannya dipilih sesuai bahasa
 * permintaan (header Accept-Language) oleh ApiExceptionHandler.
 */
public class ApiException extends IllegalArgumentException {

    private final transient Object[] args;

    public ApiException(String code, Object... args) {
        super(code);
        this.args = args;
    }

    public String getCode() {
        return getMessage();
    }

    public Object[] getArgs() {
        return args;
    }
}
