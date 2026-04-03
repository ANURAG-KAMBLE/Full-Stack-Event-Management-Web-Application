package com.event.eventManagement.service.seviceImpl;

import com.event.eventManagement.entity.Event;
import com.event.eventManagement.repository.EventRepository;
import com.event.eventManagement.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EventServiceImpl implements EventService {

    @Autowired
    private EventRepository eventRepository;

    public Event createEvent(Event event) {
        // validate name not empty
        if (event.getName() == null || event.getName().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event name is required");
        }

        // check duplicate by name (case-insensitive optional)
        if (eventRepository.existsByName(event.getName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Event with same name already exists");
        }

        return eventRepository.save(event);
    }
    @Override
    public Page<Event> getAllEvent(Pageable page) {
        return eventRepository.findAll(page);
    }

    @Override
    public Event getEventById(Long id) {
        return eventRepository.findById(id).orElseThrow(()->new RuntimeException("Event is not found"));
    }

    @Override
    public Event updateEvent(Event event, Long id) {
        Event e=getEventById(id);
        e.setName(event.getName()!=null? event.getName() : e.getName());
        e.setDescription(event.getDescription()!=null ? event.getDescription():e.getDescription());
        e.setStartDate(event.getStartDate()!=null ? event.getStartDate():e.getStartDate());
        e.setEndDate(event.getEndDate()!=null?event.getEndDate():e.getEndDate());
        e.setFee(event.getFee()!=null?event.getFee():e.getFee());
        eventRepository.save(e);
        return e;
    }

    @Override
    public void deleteEvent(long id) {
        Event e=getEventById(id);
        eventRepository.delete(e);
    }
}
