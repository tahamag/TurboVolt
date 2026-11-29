using Microsoft.AspNetCore.Mvc;
using TurboVolt.DTOs;
using TurboVolt.Services;

namespace TurboVolt.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ArticleNonVenduController : ControllerBase
    {
        private readonly IArticleNonVenduService _articleNonVenduService;

        public ArticleNonVenduController(IArticleNonVenduService articleNonVenduService)
        {
            _articleNonVenduService = articleNonVenduService;
        }

        // GET: api/ArticleNonVendu?dateDebut=2026-08-29&dateFin=2026-11-29&articleSearch=REF&pageNumber=1&pageSize=10
        [HttpGet]
        public async Task<ActionResult<PagedResult<ArticleNonVenduDto>>> GetArticlesNonVendus(
            [FromQuery] DateTime? dateDebut = null,
            [FromQuery] DateTime? dateFin = null,
            [FromQuery] string? articleSearch = null,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            var result = await _articleNonVenduService.GetArticlesNonVendusPagedAsync(
                dateDebut,
                dateFin,
                articleSearch,
                pageNumber,
                pageSize);

            return Ok(result);
        }
    }
}