package com.web.platform.controller;
import com.web.platform.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

//@RestController
@RequestMapping("/mail")
public class TestEmailController {

    @Autowired
    private EmailService emailService;

    @GetMapping("/send")
    public String sendMail(){

        emailService.sendEmail(
                "your-second-email@gmail.com",
                "Testing Mail",
                "Spring Boot Gmail setup successful!"
        );

        return "Mail sent successfully";
    }
}
