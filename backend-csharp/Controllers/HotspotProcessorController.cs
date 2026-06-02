using MediScanProcessor.Services;
using Microsoft.AspNetCore.Mvc;

namespace MediScanProcessor.Controllers;

[ApiController]
[Route("api/hotspotprocessor")]
public class HotspotProcessorController : ControllerBase
{
    private readonly HotspotAnalysisService _service;
    private readonly ILogger<HotspotProcessorController> _logger;

    public HotspotProcessorController(HotspotAnalysisService service,
                                       ILogger<HotspotProcessorController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpPost("analyze")]
    [ProducesResponseType(typeof(AnalysisResult), 200)]
    public IActionResult Analyze([FromBody] AnalysisRequest request)
    {
        _logger.LogInformation("Analyzing hotspot: {Description}", request.Description);
        var result = _service.Analyze(request);
        return Ok(result);
    }

    [HttpPost("metadata")]
    [ProducesResponseType(typeof(MetadataResult), 200)]
    public IActionResult ExtractMetadata([FromBody] MetadataRequest request)
    {
        var result = _service.ExtractMetadata(request);
        return Ok(result);
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new
    {
        status = "healthy",
        service = "MediScan C# Processor",
        version = "1.0.0",
        timestamp = DateTime.UtcNow
    });
}
