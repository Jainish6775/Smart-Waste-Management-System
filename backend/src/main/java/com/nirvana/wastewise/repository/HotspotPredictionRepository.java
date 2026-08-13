package com.nirvana.wastewise.repository;

import com.nirvana.wastewise.document.HotspotPrediction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface HotspotPredictionRepository extends MongoRepository<HotspotPrediction, String> {

    List<HotspotPrediction> findByZoneId(String zoneId);
}
