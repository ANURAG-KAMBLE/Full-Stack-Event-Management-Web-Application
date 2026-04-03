package com.event.eventManagement.service.seviceImpl;

import com.event.eventManagement.entity.Event;
import com.event.eventManagement.entity.User;
import com.event.eventManagement.repository.UserRepository;
import com.event.eventManagement.service.EventService;
import com.event.eventManagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EventService eventService;

    public  User getLoggedInUser(){
      Authentication auth= SecurityContextHolder.getContext().getAuthentication();
      String email= auth.getName();
      return userRepository.findByEmail(email).orElseThrow(()->new UsernameNotFoundException("User not found"));
    }

    @Override
    public User createUser(User u) {
        if(userRepository.existsByEmail(u.getEmail())){
            throw new RuntimeException("Email already exist");
        }
        if (u.getRoles() == null || u.getRoles().isEmpty()) {
            u.setRoles(Arrays.asList("USER"));
        }
        Set<String> allowedRoles = Set.of("USER", "ADMIN");
        boolean invalidRole = u.getRoles().stream()
                        .anyMatch(role -> !allowedRoles.contains(role));
        if (invalidRole) {
            throw new RuntimeException("Invalid role provided");
        }

        u.setPassword(passwordEncoder.encode(u.getPassword()));
        return userRepository.save(u);
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(()->new RuntimeException("User not found"));
    }

    @Override
    public Set<Event> updateEventByUserId(Long eventId) {
        User u = getLoggedInUser();
        Event e = eventService.getEventById(eventId); // will throw if not found

        // initialize set if null
        if (u.getEvents() == null) {
            u.setEvents(new HashSet<>());
        }

        // Check if user already joined (uses Event.equals/hashCode)
        if (u.getEvents().contains(e)) {
            // Return HTTP 409 to indicate conflict (already joined)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User already joined this event");
        }

        u.getEvents().add(e);
        userRepository.save(u);
        return u.getEvents();
    }

    @Override
    public Set<Event> getAllUserEvents() {
        User u = getLoggedInUser();
        return u.getEvents();
    }

    @Override
    public void deleteEventByUserById( Long eventId) {
        Set<Event> allEvents;
        User u=getLoggedInUser();
        allEvents=u.getEvents();
       Set<Event>events= allEvents.stream().filter(e->e.getId()!=eventId).collect(Collectors.toSet());
       u.setEvents(events);
       userRepository.save(u);
    }

}
