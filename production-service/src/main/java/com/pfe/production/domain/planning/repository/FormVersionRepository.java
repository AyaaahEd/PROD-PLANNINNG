package com.pfe.production.domain.planning.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.pfe.production.domain.planning.model.FormVersion;

public interface FormVersionRepository extends MongoRepository<FormVersion, String> {
}
