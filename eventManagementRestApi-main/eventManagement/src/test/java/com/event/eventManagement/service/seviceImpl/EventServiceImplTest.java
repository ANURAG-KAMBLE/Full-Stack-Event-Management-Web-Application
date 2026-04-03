package com.event.eventManagement.service.seviceImpl;

import com.event.eventManagement.entity.Event;
import com.event.eventManagement.repository.EventRepository;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class EventServiceImplTest {

    @Mock
    EventRepository eventRepository;

    @InjectMocks
    EventServiceImpl eventService;

    @BeforeAll
    public static void init(){
        System.out.println("Before all");
    }


    @Test
    void createEventTest(){
        System.out.println("check up");
        Event event = new Event();
        event.setName("Spring Boot Workshop");

        doReturn(event)
                .when(eventRepository)
                .save(any(Event.class));
        Event savedEvent = eventService.createEvent(event);

        assertNotNull(savedEvent);
        assertEquals("Spring Boot Workshop", savedEvent.getName());



     }

    @Test
    public void deleteProductSuccessfully(){


        // Arrange
        Event event = new Event();
        event.setId(1L);

        when(eventRepository.findById(1L))
                .thenReturn(Optional.of(event));

        // Act
        eventService.deleteEvent(1L);

        // Assert
        verify(eventRepository, times(1)).delete(event);
    }


}