package com.mediscan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class MediScan360Application {
    public static void main(String[] args) {
        SpringApplication.run(MediScan360Application.class, args);
    }
}
