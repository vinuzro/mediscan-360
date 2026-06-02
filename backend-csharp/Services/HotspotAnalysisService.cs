namespace MediScanProcessor.Services;

public class HotspotAnalysisService
{
    private static readonly Dictionary<string, string[]> EquipmentKeywords = new()
    {
        ["Ventilator"] = new[] { "ventilator", "vent", "breathing", "respiratory", "airway", "hamilton", "draeger" },
        ["Monitor"] = new[] { "monitor", "ecg", "ekg", "vitals", "display", "screen", "philips", "intellivue" },
        ["IV Pump"] = new[] { "pump", "iv", "infusion", "drip", "baxter", "sigma" },
        ["MRI"] = new[] { "mri", "magnetic", "resonance", "coil", "siemens", "magnetom", "gradient" },
        ["CT Scanner"] = new[] { "ct", "scanner", "tomography", "computed", "gantry" },
        ["Defibrillator"] = new[] { "defib", "aed", "shock", "cardiac", "zoll", "lifepak" },
        ["Anesthesia Machine"] = new[] { "anesthesia", "anaesthesia", "gas", "drager", "perseus", "agent" },
        ["Surgical Light"] = new[] { "light", "lamp", "led", "surgical", "illuminat", "stryker" },
        ["X-Ray"] = new[] { "xray", "x-ray", "radiograph", "film", "digital", "detector" },
        ["Ultrasound"] = new[] { "ultrasound", "sonograph", "probe", "transducer", "ge", "philips" },
    };

    private static readonly Dictionary<string, string> MaintenanceIntervals = new()
    {
        ["Ventilator"] = "Every 30 days — check circuits, valves, filters",
        ["Monitor"] = "Every 90 days — calibrate sensors, check leads",
        ["IV Pump"] = "Every 60 days — clean mechanism, test accuracy",
        ["MRI"] = "Every 180 days — helium levels, gradient calibration",
        ["CT Scanner"] = "Every 90 days — tube current, detector calibration",
        ["Defibrillator"] = "Every 30 days — charge test, pad check",
        ["Anesthesia Machine"] = "Every 14 days — gas leaks, agent level, filter",
        ["Surgical Light"] = "Every 180 days — bulb hours, intensity check",
        ["X-Ray"] = "Every 90 days — exposure calibration, detector check",
        ["Ultrasound"] = "Every 90 days — probe cleaning, depth calibration",
    };

    public AnalysisResult Analyze(AnalysisRequest request)
    {
        var detectedEquipment = DetectEquipment(request.Description ?? "", request.RegionLabel ?? "");
        var riskScore = CalculateRisk(request);
        var status = riskScore >= 70 ? "CRITICAL" : riskScore >= 40 ? "NEEDS_ATTENTION" : "OK";

        return new AnalysisResult
        {
            DetectedEquipmentType = detectedEquipment,
            ConfidenceScore = CalculateConfidence(request.Description ?? "", detectedEquipment),
            RiskScore = riskScore,
            SuggestedStatus = status,
            MaintenanceNote = MaintenanceIntervals.GetValueOrDefault(detectedEquipment, "Standard periodic inspection recommended"),
            RecommendedAction = GetRecommendedAction(status, detectedEquipment),
            ProcessedAt = DateTime.UtcNow
        };
    }

    public MetadataResult ExtractMetadata(MetadataRequest request)
    {
        return new MetadataResult
        {
            EstimatedPitch = NormalizePitch(request.ClickY),
            EstimatedYaw = NormalizeYaw(request.ClickX),
            RegionLabel = ClassifyRegion(request.ClickX, request.ClickY),
            ProcessedAt = DateTime.UtcNow
        };
    }

    private string DetectEquipment(string description, string regionLabel)
    {
        var combined = (description + " " + regionLabel).ToLower();
        var best = "General Medical Equipment";
        var bestScore = 0;

        foreach (var (equipment, keywords) in EquipmentKeywords)
        {
            var score = keywords.Count(k => combined.Contains(k));
            if (score > bestScore) { bestScore = score; best = equipment; }
        }
        return best;
    }

    private double CalculateConfidence(string description, string equipment)
    {
        if (string.IsNullOrWhiteSpace(description)) return 0.55;
        var keywords = EquipmentKeywords.GetValueOrDefault(equipment, Array.Empty<string>());
        var matches = keywords.Count(k => description.ToLower().Contains(k));
        return Math.Min(0.95, 0.55 + (matches * 0.12));
    }

    private int CalculateRisk(AnalysisRequest req)
    {
        var score = 0;
        if (req.DaysSinceLastMaintenance.HasValue)
        {
            var days = req.DaysSinceLastMaintenance.Value;
            if (days > 60) score += 40;
            else if (days > 30) score += 20;
            else score += 5;
        }
        if (req.IsOverdue == true) score += 30;
        if (req.PriorAnnotationsCount.HasValue && req.PriorAnnotationsCount.Value > 2) score += 20;
        return Math.Min(100, score);
    }

    private string GetRecommendedAction(string status, string equipment) => status switch
    {
        "CRITICAL" => $"IMMEDIATE: Take {equipment} offline and schedule urgent biomedical inspection.",
        "NEEDS_ATTENTION" => $"Schedule {equipment} maintenance within 7 days. Increase monitoring frequency.",
        _ => $"{equipment} is within normal operating parameters. Continue standard monitoring schedule."
    };

    private double NormalizePitch(double clickY) => Math.Round((50 - clickY) / 50.0 * 45.0, 2);
    private double NormalizeYaw(double clickX) => Math.Round((clickX / 100.0 * 360.0) - 180.0, 2);

    private string ClassifyRegion(double x, double y) => (x, y) switch
    {
        var (cx, cy) when cy < 30 => "Ceiling / Overhead equipment",
        var (cx, cy) when cy > 70 => "Floor level / Base equipment",
        var (cx, cy) when cx < 25 => "Left wall panel",
        var (cx, cy) when cx > 75 => "Right wall panel",
        _ => "Central zone / Main equipment area"
    };
}

public class AnalysisRequest
{
    public string? Description { get; set; }
    public string? RegionLabel { get; set; }
    public int? DaysSinceLastMaintenance { get; set; }
    public bool? IsOverdue { get; set; }
    public int? PriorAnnotationsCount { get; set; }
}

public class AnalysisResult
{
    public string DetectedEquipmentType { get; set; } = "";
    public double ConfidenceScore { get; set; }
    public int RiskScore { get; set; }
    public string SuggestedStatus { get; set; } = "";
    public string MaintenanceNote { get; set; } = "";
    public string RecommendedAction { get; set; } = "";
    public DateTime ProcessedAt { get; set; }
}

public class MetadataRequest
{
    public double ClickX { get; set; }
    public double ClickY { get; set; }
    public double ViewerWidth { get; set; }
    public double ViewerHeight { get; set; }
}

public class MetadataResult
{
    public double EstimatedPitch { get; set; }
    public double EstimatedYaw { get; set; }
    public string RegionLabel { get; set; } = "";
    public DateTime ProcessedAt { get; set; }
}
