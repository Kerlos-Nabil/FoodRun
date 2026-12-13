using System.Text.RegularExpressions;

namespace FoodRun.Application.Common.Helpers;

public static partial class SlugHelper
{
    public static string Slugify(string text, string fallback = "item")
    {
        var slug = text.Trim().ToLowerInvariant();
        slug = NonAlphanumericRegex().Replace(slug, string.Empty);
        slug = WhitespaceRegex().Replace(slug, "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? fallback : slug;
    }

    [GeneratedRegex(@"[^a-z0-9\s-]")]
    private static partial Regex NonAlphanumericRegex();

    [GeneratedRegex(@"\s+")]
    private static partial Regex WhitespaceRegex();
}
