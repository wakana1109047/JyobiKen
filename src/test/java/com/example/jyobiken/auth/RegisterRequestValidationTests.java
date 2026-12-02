package com.example.jyobiken.auth;

import com.example.jyobiken.auth.dto.RegisterRequest;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class RegisterRequestValidationTests {
    private static Validator validator;
    private static ValidatorFactory validationFactory;

    @BeforeAll
    static void setUpValidator() {
        var factory = Validation.buildDefaultValidatorFactory();
        validationFactory = factory;
        validator = factory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        validationFactory.close();
    }

    @Test
    void rejectsPasswordsWithSevenOrFewerCharacters() {
        assertPasswordInvalid("Abc1234");
        assertPasswordInvalid("Ab123");
    }

    @Test
    void rejectsPasswordsContainingOnlyLetters() {
        assertPasswordInvalid("OnlyLetters");
    }

    @Test
    void rejectsPasswordsContainingOnlyDigits() {
        assertPasswordInvalid("12345678");
    }

    @Test
    void acceptsPasswordWithAtLeastEightCharactersIncludingLettersAndDigits() {
        assertTrue(validator.validate(request("Passw0rd")).isEmpty());
    }

    private RegisterRequest request(String password) {
        return new RegisterRequest(
                "Test Student",
                "情報システム科",
                1,
                "test@morijyobi.ac.jp",
                null,
                password,
                password,
                false);
    }

    private void assertPasswordInvalid(String password) {
        assertTrue(validator.validate(request(password)).stream()
                .anyMatch(violation -> "password".equals(violation.getPropertyPath().toString())));
    }
}
