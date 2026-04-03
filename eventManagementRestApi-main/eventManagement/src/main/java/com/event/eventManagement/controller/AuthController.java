package com.event.eventManagement.controller;

import com.event.eventManagement.entity.AuthModel;
import com.event.eventManagement.entity.JwtResponse;
import com.event.eventManagement.entity.User;
import com.event.eventManagement.security.JwtService;
import com.event.eventManagement.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@CrossOrigin(origins = "http://localhost:5173") // adjust front-end origin as needed
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtTokenService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthModel authModel){

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        authModel.getEmail(),
                        authModel.getPassword()
                )
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        String token = jwtTokenService.generateToken(userDetails);

        return ResponseEntity.ok(new JwtResponse(token));
    }
    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody User u){
        // Make sure UserService encodes password before saving
        User created = userService.createUser(u);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PostMapping("/authenticate")
    public Authentication authentication(Authentication authentication){
        // returns the current authentication (useful for front-end token checks)
        return authentication;
    }
}
