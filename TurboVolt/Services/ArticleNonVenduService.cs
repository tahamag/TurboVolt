using Dapper;
using Microsoft.Data.SqlClient;
using TurboVolt.DTOs;

namespace TurboVolt.Services
{
    public interface IArticleNonVenduService
    {
        Task<PagedResult<ArticleNonVenduDto>> GetArticlesNonVendusPagedAsync(
            DateTime? dateDebut,
            DateTime? dateFin,
            string? articleSearch,
            int pageNumber = 1,
            int pageSize = 10);
    }

    public class ArticleNonVenduService : IArticleNonVenduService
    {
        private readonly string _connectionString;

        private const string ArticlesNonVendusPagedSql = @"
            WITH FilteredArticles AS (
                SELECT 
                    a.IdArticle,
                    a.RefArticle,
                    a.Designation,
                    ISNULL(a.PrixVenteArticleHT, 0) AS PrixVenteHt,
                    ISNULL(a.PrixAchat, 0) AS PrixAchat,
                    ROW_NUMBER() OVER (ORDER BY a.RefArticle ASC, a.IdArticle ASC) AS RowNum,
                    COUNT(*) OVER () AS TotalCount
                FROM dbo.ARTICLE a
                WHERE ISNULL(a.Supprime, 0) = 0  AND ISNULL(a.IsActive,0)= 0
                  AND (@ArticleSearch IS NULL OR a.RefArticle LIKE '%' + @ArticleSearch + '%' OR a.Designation LIKE '%' + @ArticleSearch + '%')
                  AND NOT EXISTS (
                      SELECT 1
                      FROM dbo.BLIVRAISON_X_ARTICLE la
                      INNER JOIN dbo.BLIVRAISON bl 
                          ON la.IdBonLivraison = bl.IdBonLivraison
                      WHERE la.IdArticle = a.IdArticle
                        AND ISNULL(bl.Supprime, 0) = 0
                        AND (@DateDebut IS NULL OR bl.DateCreation >= @DateDebut)
                        AND (@DateFin IS NULL OR bl.DateCreation < DATEADD(DAY, 1, CAST(@DateFin AS DATE)))
                  )
            )
            SELECT 
                IdArticle,
                RefArticle,
                Designation,
                PrixVenteHt,
                PrixAchat,
                TotalCount
            FROM FilteredArticles
            WHERE RowNum BETWEEN ((@PageNumber - 1) * @PageSize) + 1 AND (@PageNumber * @PageSize)
            ORDER BY RowNum;
        ";

        public ArticleNonVenduService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
        }

        public async Task<PagedResult<ArticleNonVenduDto>> GetArticlesNonVendusPagedAsync(
            DateTime? dateDebut = null,
            DateTime? dateFin = null,
            string? articleSearch = null,
            int pageNumber = 1,
            int pageSize = 10)
        {
            var safePageNumber = pageNumber < 1 ? 1 : pageNumber;
            var safePageSize = pageSize < 1 ? 10 : pageSize;

            using var connection = new SqlConnection(_connectionString);

            var rows = (await connection.QueryAsync<ArticleNonVenduRow>(
                ArticlesNonVendusPagedSql,
                new
                {
                    DateDebut = dateDebut,
                    DateFin = dateFin,
                    ArticleSearch = string.IsNullOrWhiteSpace(articleSearch) ? null : articleSearch.Trim(),
                    PageNumber = safePageNumber,
                    PageSize = safePageSize
                }
            )).ToList();

            var totalCount = rows.FirstOrDefault()?.TotalCount ?? 0;

            var items = rows.Select(r => new ArticleNonVenduDto
            {
                IdArticle = r.IdArticle,
                RefArticle = r.RefArticle,
                Designation = r.Designation,
                PrixVenteHt = r.PrixVenteHt,
                PrixAchat = r.PrixAchat
            }).ToList();

            return new PagedResult<ArticleNonVenduDto>
            {
                Items = items,
                TotalCount = totalCount,
                PageNumber = safePageNumber,
                PageSize = safePageSize
            };
        }

        private sealed class ArticleNonVenduRow : ArticleNonVenduDto
        {
            public int TotalCount { get; set; }
        }
    }
}