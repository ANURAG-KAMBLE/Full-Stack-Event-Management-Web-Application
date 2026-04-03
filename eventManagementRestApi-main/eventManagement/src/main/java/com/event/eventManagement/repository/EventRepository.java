package com.event.eventManagement.repository;

import com.event.eventManagement.entity.Event;
import com.event.eventManagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;


@Repository
public interface EventRepository extends JpaRepository<Event,Long> {
    boolean existsByName(String name);
    Optional<Event> findByName(String name);

}
