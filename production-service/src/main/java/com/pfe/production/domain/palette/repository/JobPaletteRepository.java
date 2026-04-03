package com.pfe.production.domain.palette.repository;

import com.pfe.production.domain.palette.model.JobPalette;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobPaletteRepository extends MongoRepository<JobPalette, String> {
    Optional<JobPalette> findByPaletteNumber(String paletteNumber);

    List<JobPalette> findByJobsJobId(String jobId);
}

