package com.example.jyobiken.user.entity;

import java.util.Locale;

public enum GroupStatus {
    ACTIVE("active"),
    ENDED("ended"),
    DELETED("deleted");

    private final String value;

    GroupStatus(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static GroupStatus fromValue(String value) {
        for (GroupStatus status : values()) {
            if (status.value.equals(value.toLowerCase(Locale.ROOT))) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown group status: " + value);
    }
}
