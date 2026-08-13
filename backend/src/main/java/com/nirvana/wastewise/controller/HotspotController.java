package com.nirvana.wastewise.controller;

import com.nirvana.wastewise.document.HotspotPrediction;
import com.nirvana.wastewise.dto.response.ApiResponse;
import com.nirvana.wastewise.service.HotspotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hotspots")
@RequiredArgsConstructor
public class HotspotController {

    private final HotspotService hotspotService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<HotspotPrediction>>> getHotspots() {
        List<HotspotPrediction> hotspots = hotspotService.getActiveHotspots();
        return ResponseEntity.ok(ApiResponse.ok(hotspots));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<List<HotspotPrediction>>> refreshHotspots() {
        List<HotspotPrediction> hotspots = hotspotService.refreshPredictions();
        return ResponseEntity.ok(ApiResponse.ok(hotspots, "XGBoost hotspot predictions refreshed"));
    }
}
