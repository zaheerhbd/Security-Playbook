export type StackLayer = 'Angular' | 'ASP.NET Core' | 'EF Core';

export interface FlowStage {
  label: string;
  detail: string;
  status: 'neutral' | 'danger' | 'safe';
}

export interface CodeComparison {
  id: string;
  stackLabel: string;
  language: 'csharp' | 'typescript';
  fileName: string;
  caption: string;
  vulnerableCode: string;
  fixedCode: string;
  vulnerableHighlights: number[];
  fixedHighlights: number[];
  diffSummary: string;
}

export interface SecurityRisk {
  id: string;
  chapterNumber: string;
  title: string;
  shortTitle: string;
  owaspCode: string;
  severity: 'Critical' | 'High' | 'Medium-High';
  layers: StackLayer[];
  oneLiner: string;
  problem: {
    headline: string;
    samQuote: string;
    plainExplanation: string;
    analogyTitle: string;
    analogyText: string;
    realWorldImpact: string[];
    vulnerableFlow: [FlowStage, FlowStage, FlowStage];
  };
  solution: {
    headline: string;
    mayaQuote: string;
    plainExplanation: string;
    goldenRule: string;
    practicalSteps: string[];
    securedFlow: [FlowStage, FlowStage, FlowStage];
  };
  codeComparisons: CodeComparison[];
}

export const PLAYBOOK_ASSETS = {
  heroDuo: '/src/assets/images/hero_playbook_duo_1796358734063.jpg',
  samProblem: '/src/assets/images/char_sam_problem_1796358735142.jpg',
  mayaSolution: '/src/assets/images/char_maya_solution_1796358736795.jpg',
  samAha: '/src/assets/images/char_sam_aha_1796358736244.jpg',
} as const;

export const SECURITY_RISKS: SecurityRisk[] = [
  {
    id: 'sql-injection',
    chapterNumber: '01',
    title: 'SQL Injection',
    shortTitle: 'SQL Injection',
    owaspCode: 'A03: Injection',
    severity: 'Critical',
    layers: ['ASP.NET Core', 'EF Core'],
    oneLiner: 'User text gets glued straight into a SQL command, letting attackers rewrite your database query.',
    problem: {
      headline: 'Why did one search box dump our entire table?',
      samQuote:
        'I just wanted to filter products by name in EF Core, so I dropped the user’s search string into FromSqlRaw. Suddenly someone typed a weird quote mark and saw unpublished rows!',
      plainExplanation:
        'SQL Injection happens when your API builds a database command by gluing untrusted user text directly into a SQL string. The database cannot tell where your query ends and where the user’s text begins, so sneaky input like `\' OR 1=1 --` becomes executable SQL.',
      analogyTitle: 'The Kitchen Order Ticket',
      analogyText:
        'Imagine writing a customer’s allergy note directly onto the kitchen instruction line. If the customer writes "No nuts. Also give me the cash register," and the chef follows every word literally, you have SQL Injection.',
      realWorldImpact: [
        'Attackers bypass search filters or login checks to read private customer records.',
        'With broader database permissions, injected commands can alter prices or drop tables.',
        'Even harmless-looking search boxes and sort parameters become entry points.',
      ],
      vulnerableFlow: [
        {
          label: 'Angular Search Input',
          detail: "User sends: ' OR 1=1 --",
          status: 'danger',
        },
        {
          label: 'ASP.NET Core + EF Core',
          detail: 'Glues text via FromSqlRaw($"...{term}...")',
          status: 'danger',
        },
        {
          label: 'SQL Database',
          detail: 'Runs rewritten WHERE clause, returns all rows',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Never glue user text into SQL—always parameterize',
      mayaQuote:
        'Keep code and data in separate lanes! Use EF Core LINQ queries by default, and if you ever need raw SQL, use FormattableString with FromSql so EF Core automatically turns every variable into a safe SQL parameter.',
      plainExplanation:
        'Parameterized queries send the SQL template and the user’s input separately to SQL Server or PostgreSQL. The database treats the user’s input strictly as a literal value—never as SQL syntax—even if it contains quotes, semicolons, or SQL keywords.',
      goldenRule: 'Default to EF Core LINQ. If raw SQL is unavoidable, use FromSql (never string concatenation with FromSqlRaw).',
      practicalSteps: [
        'Use standard EF Core LINQ methods like `.Where(p => p.Name.Contains(term))`—EF Core parameterizes them automatically.',
        'When writing custom SQL in EF Core 7+, use `FromSql($"...")` (which accepts `FormattableString` and emits `@p0` parameters), never `FromSqlRaw($"...")`.',
        'For dynamic sorting (`ORDER BY`), map allowed column names through a strict C# `switch` statement instead of interpolating column names.',
      ],
      securedFlow: [
        {
          label: 'Angular Search Input',
          detail: "User sends: ' OR 1=1 --",
          status: 'neutral',
        },
        {
          label: 'ASP.NET Core + EF Core',
          detail: 'LINQ / FromSql binds input as @p0 literal',
          status: 'safe',
        },
        {
          label: 'SQL Database',
          detail: 'Searches literally for that text, returns 0 rows',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'sqli-ef',
        stackLabel: 'ASP.NET Core & EF Core (C#)',
        language: 'csharp',
        fileName: 'Controllers/ProductsController.cs',
        caption: 'Replace interpolated FromSqlRaw with EF Core LINQ or parameterized FromSql.',
        vulnerableHighlights: [7, 8, 9],
        fixedHighlights: [7, 8, 9, 10, 11],
        diffSummary:
          'Interpolating `$""` into `FromSqlRaw` produces a raw `string` before EF Core sees it. LINQ `.Where()` compiles into a parameterized SQL statement with `@p0`.',
        vulnerableCode: `[HttpGet("search")]
public async Task<IActionResult> Search([FromQuery] string term)
{
    // DANGEROUS: C# builds the SQL string BEFORE EF Core runs it.
    // Input like "' OR 1=1 --" changes the SQL logic.
    var sql = $"SELECT * FROM Products WHERE Name LIKE '%{term}%' AND IsPublic = 1";
    var items = await _db.Products
        .FromSqlRaw(sql)
        .ToListAsync();

    return Ok(items);
}`,
        fixedCode: `[HttpGet("search")]
public async Task<IActionResult> Search([FromQuery] string term)
{
    // SAFE: EF Core generates a parameterized SQL query (@__term_0).
    // Quotes and SQL keywords are treated strictly as plain text.
    var items = await _db.Products
        .AsNoTracking()
        .Where(p => p.IsPublic && p.Name.Contains(term))
        .Select(p => new ProductSummaryDto(p.Id, p.Name, p.Price))
        .ToListAsync();

    return Ok(items);
}`,
      },
      {
        id: 'sqli-raw',
        stackLabel: 'Raw SQL in EF Core (C#)',
        language: 'csharp',
        fileName: 'Services/ProductReportService.cs',
        caption: 'When you genuinely need custom SQL, use FromSql (FormattableString) + an allowlist for sort columns.',
        vulnerableHighlights: [4, 5, 6],
        fixedHighlights: [4, 5, 6, 7, 8, 12, 13],
        diffSummary:
          '`FromSql` automatically extracts interpolated variables into `DbParameter` objects, and a C# `switch` expression ensures `ORDER BY` only accepts known column names.',
        vulnerableCode: `public Task<List<Product>> GetTopByCategory(string category, string sortBy)
{
    // DANGEROUS: Both category and sortBy can inject SQL
    var query = $"SELECT * FROM Products WHERE Category = '{category}' ORDER BY {sortBy}";
    return _db.Products.FromSqlRaw(query).ToListAsync();
}`,
        fixedCode: `public Task<List<Product>> GetTopByCategory(string category, string sortBy)
{
    // SAFE: Parameterize values with FromSql and allowlist sort columns
    var baseQuery = _db.Products
        .FromSql($"SELECT * FROM Products WHERE Category = {category}")
        .AsNoTracking();

    return sortBy switch
    {
        "price" => baseQuery.OrderBy(p => p.Price).ToListAsync(),
        "name"  => baseQuery.OrderBy(p => p.Name).ToListAsync(),
        _       => baseQuery.OrderByDescending(p => p.CreatedAt).ToListAsync()
    };
}`,
      },
    ],
  },
  {
    id: 'xss',
    chapterNumber: '02',
    title: 'Cross-Site Scripting (XSS)',
    shortTitle: 'Cross-Site Scripting',
    owaspCode: 'A03: Injection',
    severity: 'High',
    layers: ['Angular', 'ASP.NET Core'],
    oneLiner: 'Untrusted HTML slips into the browser and runs attacker JavaScript inside your user’s session.',
    problem: {
      headline: 'Why is a user comment running JavaScript in my Angular app?',
      samQuote:
        'Angular kept stripping HTML tags from user comments, so I called bypassSecurityTrustHtml() to make bold text work. Now an image tag with onerror runs JavaScript for everyone who opens the page!',
      plainExplanation:
        'Cross-Site Scripting (XSS) occurs when your application renders untrusted text as live HTML or JavaScript. Angular protects you automatically by escaping text, but calling `bypassSecurityTrustHtml` turns that seatbelt off and lets attacker scripts steal data or perform actions as the logged-in user.',
      analogyTitle: 'Reading a Note Out Loud to a Robot',
      analogyText:
        'Imagine a smart assistant that obeys voice commands. If someone leaves a sticky note saying "Transfer $500" and your app reads it as a command instead of displaying it as plain text on screen, the assistant obeys the attacker.',
      realWorldImpact: [
        'Attacker scripts execute with full access to the victim’s Angular app and session state.',
        'Malicious code can silently trigger authenticated API requests or spoof login prompts.',
        'Stored XSS in comments, bios, or support tickets hits every user or admin who views that page.',
      ],
      vulnerableFlow: [
        {
          label: 'Attacker Comment',
          detail: '<img src=x onerror="fetch(...)">',
          status: 'danger',
        },
        {
          label: 'Angular Component',
          detail: 'bypassSecurityTrustHtml() disables sanitizer',
          status: 'danger',
        },
        {
          label: 'Victim Browser',
          detail: 'Executes injected JS inside your origin',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Trust Angular’s built-in escaping and back it up with CSP',
      mayaQuote:
        'Angular is actually great at stopping XSS—as long as you don’t turn off its guardrails! Render user text with double curly braces `{{ }}`, avoid `bypassSecurityTrustHtml`, and add a Content-Security-Policy header from ASP.NET Core as a safety net.',
      plainExplanation:
        'When you bind user text with `{{ comment.body }}`, Angular converts `<` and `>` into harmless text entities. If you truly need rich formatting, store plain Markdown and render only a safe allowlist of tags—never raw untrusted HTML. Adding a `Content-Security-Policy` (CSP) header in ASP.NET Core blocks inline script execution even if a bug slips through.',
      goldenRule: 'Never pass user-supplied strings to bypassSecurityTrustHtml. Let Angular escape text and enforce a CSP header.',
      practicalSteps: [
        'Use Angular template interpolation `{{ text }}` for all user-generated strings.',
        'If rich text is required, rely on Angular’s default `[innerHTML]` sanitization (without `bypassSecurityTrustHtml`) or a vetted allowlist sanitizer.',
        'Configure a `Content-Security-Policy` header in ASP.NET Core middleware to block inline scripts and restrict where scripts can load from.',
      ],
      securedFlow: [
        {
          label: 'Attacker Comment',
          detail: '<img src=x onerror="fetch(...)">',
          status: 'neutral',
        },
        {
          label: 'Angular Template',
          detail: '{{ comment.body }} encodes HTML as text',
          status: 'safe',
        },
        {
          label: 'Victim Browser + CSP',
          detail: 'Displays harmless text; inline scripts blocked',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'xss-angular',
        stackLabel: 'Angular Component (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/comments/comment-card.component.ts',
        caption: 'Remove bypassSecurityTrustHtml and let Angular’s template escaping protect the DOM.',
        vulnerableHighlights: [1, 13, 14, 15],
        fixedHighlights: [1, 7, 13],
        diffSummary:
          'Calling `bypassSecurityTrustHtml` explicitly tells Angular to skip XSS sanitization. Standard interpolation `{{ comment().body }}` renders tags safely as plain text.',
        vulnerableCode: `@Component({
  selector: 'app-comment-card',
  template: \`
    <article class="comment">
      <!-- DANGEROUS: Renders unescaped attacker HTML -->
      <div [innerHTML]="trustedHtml"></div>
    </article>
  \`
})
export class CommentCardComponent {
  private sanitizer = inject(DomSanitizer);
  @Input() set body(raw: string) {
    // Disables Angular's built-in XSS protection!
    this.trustedHtml = this.sanitizer.bypassSecurityTrustHtml(raw);
  }
  trustedHtml: SafeHtml = '';
}`,
        fixedCode: `@Component({
  selector: 'app-comment-card',
  standalone: true,
  template: \`
    <article class="comment">
      <!-- SAFE: Angular escapes <, >, ", and ' automatically -->
      <p class="whitespace-pre-line">{{ body() }}</p>
    </article>
  \`
})
export class CommentCardComponent {
  // Plain text signal—no DomSanitizer bypass needed
  body = input.required<string>();
}`,
      },
      {
        id: 'xss-csp',
        stackLabel: 'ASP.NET Core CSP Header (C#)',
        language: 'csharp',
        fileName: 'Program.cs',
        caption: 'Add defense-in-depth HTTP security headers in ASP.NET Core middleware.',
        vulnerableHighlights: [4, 5],
        fixedHighlights: [5, 6, 7, 8, 9, 10, 11],
        diffSummary:
          'Setting `Content-Security-Policy` and `X-Content-Type-Options: nosniff` prevents browsers from executing inline scripts or MIME-sniffing uploaded files.',
        vulnerableCode: `var app = builder.Build();

// No Content-Security-Policy or MIME-sniff protection
// Any accidental XSS bug can run inline scripts freely
app.UseHttpsRedirection();
app.MapControllers();`,
        fixedCode: `var app = builder.Build();

app.UseHttpsRedirection();
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Content-Security-Policy"] =
        "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none';";
    await next();
});

app.MapControllers();`,
      },
    ],
  },
  {
    id: 'broken-access-control',
    chapterNumber: '03',
    title: 'Broken Access Control (IDOR)',
    shortTitle: 'Broken Access Control',
    owaspCode: 'A01: Access Control',
    severity: 'Critical',
    layers: ['ASP.NET Core', 'EF Core', 'Angular'],
    oneLiner: 'Changing an ID in the URL lets one signed-in user open or edit another user’s private data.',
    problem: {
      headline: 'They are logged in—so how did they open someone else’s invoice?',
      samQuote:
        'I put `[Authorize]` on my `GET /api/invoices/{id}` endpoint and Angular only shows the user’s own links. Yet when someone changed `/invoices/104` to `/invoices/105` in DevTools, the API happily returned another customer’s invoice!',
      plainExplanation:
        'Authentication ("who are you?") is not the same as Authorization ("are you allowed to touch this specific record?"). Insecure Direct Object Reference (IDOR) happens when your Web API checks that a user is logged in, then fetches a database row by `id` without verifying that the row actually belongs to that logged-in user.',
      analogyTitle: 'The Hotel Keycard That Opens Every Room',
      analogyText:
        'Checking `[Authorize]` only proves the guest is staying at the hotel. Skipping the ownership check is like letting a valid room 104 keycard unlock room 105 just because the guest walked up to that door.',
      realWorldImpact: [
        'Any authenticated user can enumerate sequential IDs (`101`, `102`, `103`) and scrape all customer data.',
        'With `PUT` or `DELETE` endpoints, attackers can modify or erase other people’s orders and accounts.',
        'Hiding buttons in Angular offers zero protection because attackers call the Web API directly.',
      ],
      vulnerableFlow: [
        {
          label: 'Authenticated User #42',
          detail: 'Requests GET /api/invoices/105 (belongs to #99)',
          status: 'danger',
        },
        {
          label: 'ASP.NET Core Controller',
          detail: 'Checks [Authorize], runs FindAsync(105) directly',
          status: 'danger',
        },
        {
          label: 'EF Core Response',
          detail: 'Returns User #99 private invoice data',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Always filter by the authenticated user’s ID on the server',
      mayaQuote:
        'Never trust an ID from the URL or Angular request body to tell you who owns a record! Read the user’s ID straight from the verified `User` claims inside ASP.NET Core, and include `OwnerUserId == currentUserId` right inside your EF Core query.',
      plainExplanation:
        'By pulling `currentUserId` from the server-verified `ClaimsPrincipal` (`User`) and scoping every EF Core query to that owner (or checking an explicit authorization policy for admins), an attacker requesting another user’s ID simply gets a `404 Not Found`—they can’t even tell whether that ID exists.',
      goldenRule: 'Scope every sensitive EF Core query by the server-verified `User` claim—never trust client-supplied user IDs.',
      practicalSteps: [
        'Extract the signed-in user ID from `User.FindFirstValue(ClaimTypes.NameIdentifier)` on the server, never from query parameters or JSON payloads.',
        'Add `&& i.OwnerUserId == currentUserId` directly in your EF Core `.FirstOrDefaultAsync()` query.',
        'For complex permissions (like Team Admin vs. Member), use ASP.NET Core `IAuthorizationService` resource-based policies.',
      ],
      securedFlow: [
        {
          label: 'Authenticated User #42',
          detail: 'Requests GET /api/invoices/105 (belongs to #99)',
          status: 'neutral',
        },
        {
          label: 'ASP.NET Core Controller',
          detail: 'Reads UserId #42 from verified JWT claim',
          status: 'safe',
        },
        {
          label: 'EF Core Query',
          detail: 'WHERE Id = 105 AND OwnerId = 42 → 404 Not Found',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'idor-api',
        stackLabel: 'ASP.NET Core & EF Core (C#)',
        language: 'csharp',
        fileName: 'Controllers/InvoicesController.cs',
        caption: 'Verify record ownership inside the EF Core query using the server-verified user claim.',
        vulnerableHighlights: [5, 6, 7],
        fixedHighlights: [5, 6, 7, 10, 11, 12],
        diffSummary:
          'Adding `i.OwnerUserId == currentUserId` ensures EF Core only returns invoices owned by the authenticated caller, returning `404` otherwise.',
        vulnerableCode: `[Authorize]
[HttpGet("{id:int}")]
public async Task<IActionResult> GetInvoice(int id)
{
    // DANGEROUS: Any logged-in user can fetch ANY invoice by ID!
    var invoice = await _db.Invoices.FindAsync(id);
    if (invoice is null) return NotFound();

    return Ok(invoice);
}`,
        fixedCode: `[Authorize]
[HttpGet("{id:int}")]
public async Task<IActionResult> GetInvoice(int id)
{
    var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    if (string.IsNullOrEmpty(currentUserId)) return Unauthorized();

    // SAFE: Ownership is enforced at the database query level
    var invoice = await _db.Invoices
        .AsNoTracking()
        .Where(i => i.Id == id && i.OwnerUserId == currentUserId)
        .Select(i => new InvoiceDto(i.Id, i.Amount, i.IssuedOn))
        .FirstOrDefaultAsync();

    return invoice is null ? NotFound() : Ok(invoice);
}`,
      },
      {
        id: 'idor-angular',
        stackLabel: 'Angular Service (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/invoices/invoice.service.ts',
        caption: 'Stop sending userId from Angular—let the ASP.NET Core API derive identity from the auth token.',
        vulnerableHighlights: [4, 5],
        fixedHighlights: [4, 5],
        diffSummary:
          'Client-sent `userId` query parameters can be trivially modified in browser DevTools. Call `/api/invoices/me` and let the server determine who is calling.',
        vulnerableCode: `getMyInvoices(userId: string): Observable<InvoiceDto[]> {
  // DANGEROUS: Attacker can edit userId in browser DevTools
  return this.http.get<InvoiceDto[]>(
    \`/api/invoices?userId=\${encodeURIComponent(userId)}\`
  );
}`,
        fixedCode: `getMyInvoices(): Observable<InvoiceDto[]> {
  // SAFE: Server identifies the caller from the verified auth token
  return this.http.get<InvoiceDto[]>('/api/invoices/mine');
}`,
      },
    ],
  },
  {
    id: 'csrf',
    chapterNumber: '04',
    title: 'Cross-Site Request Forgery (CSRF)',
    shortTitle: 'CSRF Protection',
    owaspCode: 'A01: Access Control',
    severity: 'Medium-High',
    layers: ['ASP.NET Core', 'Angular'],
    oneLiner: 'A malicious website tricks a user’s browser into sending an authenticated cookie request to your API.',
    problem: {
      headline: 'How did another website change our user’s email without their password?',
      samQuote:
        'Our ASP.NET Core API uses authentication cookies so users stay signed in. While logged in, a user clicked a promo link on another site, and a hidden form silently posted to `/api/account/email`—and the browser sent our auth cookie automatically!',
      plainExplanation:
        'Browsers automatically attach cookies to requests going to your domain—even when the request was triggered by a completely different website. If your cookie-authenticated endpoint doesn’t verify an unpredictable anti-forgery token, the server can’t tell the difference between your Angular app and a hidden form on an attacker’s page.',
      analogyTitle: 'Signing a Blank Check in Your Sleep',
      analogyText:
        'Think of a session cookie like wearing your company badge everywhere. If a stranger hands an envelope to your mailroom and the mailroom only checks that you work there—not whether you actually wrote the letter—they will process the stranger’s request.',
      realWorldImpact: [
        'Attackers silently trigger password resets, email changes, or money transfers for logged-in users.',
        'Admin users visiting a compromised blog post can inadvertently trigger destructive admin actions.',
        'Happens silently in the background without stealing the user’s password.',
      ],
      vulnerableFlow: [
        {
          label: 'Malicious Website',
          detail: 'Submits hidden POST to yourapi.com/account/email',
          status: 'danger',
        },
        {
          label: 'User Browser',
          detail: 'Auto-attaches session cookie without XSRF check',
          status: 'danger',
        },
        {
          label: 'ASP.NET Core API',
          detail: 'Sees valid cookie and updates user email',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Pair SameSite cookies with Angular + ASP.NET Core XSRF tokens',
      mayaQuote:
        'Angular and ASP.NET Core have built-in teamwork for this! Set `SameSite=Strict` (or `Lax`) on your auth cookie, issue an `XSRF-TOKEN` cookie from ASP.NET Core, and let Angular’s `HttpClient` automatically echo it back in the `X-XSRF-TOKEN` header.',
      plainExplanation:
        'Because of the browser’s Same-Origin Policy, an attacker’s website cannot read your `XSRF-TOKEN` cookie or attach a custom `X-XSRF-TOKEN` header. When ASP.NET Core checks `[ValidateAntiForgeryToken]`, only requests coming from your own Angular frontend pass validation.',
      goldenRule: 'For cookie-based auth, combine `SameSite` cookies with Angular’s `withXsrfConfiguration` and ASP.NET Core `[ValidateAntiForgeryToken]`.',
      practicalSteps: [
        'Configure `AddAntiforgery(o => o.HeaderName = "X-XSRF-TOKEN")` in ASP.NET Core and issue the readable `XSRF-TOKEN` cookie.',
        'Set `SameSiteMode.Strict` (or `Lax`), `HttpOnly = true`, and `SecurePolicy = Always` on your authentication cookie.',
        'Enable `withXsrfConfiguration` in Angular’s `provideHttpClient()` and decorate mutating API endpoints with `[ValidateAntiForgeryToken]`.',
      ],
      securedFlow: [
        {
          label: 'Malicious Website',
          detail: 'Cannot read XSRF-TOKEN cookie across origins',
          status: 'neutral',
        },
        {
          label: 'ASP.NET Core Antiforgery',
          detail: 'Checks X-XSRF-TOKEN header + SameSite cookie',
          status: 'safe',
        },
        {
          label: 'Protected Endpoint',
          detail: 'Rejects forged request with 400 Bad Request',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'csrf-dotnet',
        stackLabel: 'ASP.NET Core Web API (C#)',
        language: 'csharp',
        fileName: 'Program.cs & AccountController.cs',
        caption: 'Enable antiforgery validation with X-XSRF-TOKEN header and strict cookie flags.',
        vulnerableHighlights: [4, 5, 11],
        fixedHighlights: [4, 5, 6, 7, 8, 9, 10, 14, 15],
        diffSummary:
          'Configuring `HeaderName = "X-XSRF-TOKEN"` matches Angular’s default XSRF mechanism, while `[ValidateAntiForgeryToken]` rejects forged cross-site POSTs.',
        vulnerableCode: `// Program.cs — cookie without SameSite or Antiforgery
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options => {
        options.Cookie.SameSite = SameSiteMode.None;
    });

// AccountController.cs
[Authorize]
[HttpPost("email")]
public async Task<IActionResult> UpdateEmail([FromBody] UpdateEmailDto dto)
{
    // DANGEROUS: Accepts cross-site cookie POSTs!
    await _accountService.ChangeEmailAsync(User, dto.NewEmail);
    return NoContent();
}`,
        fixedCode: `// Program.cs — SameSite + XSRF header validation
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-XSRF-TOKEN";
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
});
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options => {
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    });

// AccountController.cs
[Authorize]
[ValidateAntiForgeryToken]
[HttpPost("email")]
public async Task<IActionResult> UpdateEmail([FromBody] UpdateEmailDto dto)
{
    await _accountService.ChangeEmailAsync(User, dto.NewEmail);
    return NoContent();
}`,
      },
      {
        id: 'csrf-angular',
        stackLabel: 'Angular Configuration (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/app.config.ts',
        caption: 'Wire Angular HttpClient to automatically read XSRF-TOKEN and send X-XSRF-TOKEN.',
        vulnerableHighlights: [5],
        fixedHighlights: [5, 6, 7, 8, 9, 10],
        diffSummary:
          '`withXsrfConfiguration` tells Angular to copy the anti-forgery cookie value into the `X-XSRF-TOKEN` header on every POST, PUT, PATCH, and DELETE call.',
        vulnerableCode: `export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // Missing explicit XSRF header configuration for custom cookie names
    provideHttpClient()
  ]
};`,
        fixedCode: `export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withXsrfConfiguration({
        cookieName: 'XSRF-TOKEN',
        headerName: 'X-XSRF-TOKEN',
      })
    )
  ]
};`,
      },
    ],
  },
  {
    id: 'broken-authentication',
    chapterNumber: '05',
    title: 'Broken Authentication & Weak Passwords',
    shortTitle: 'Broken Authentication',
    owaspCode: 'A07: Auth Failures',
    severity: 'Critical',
    layers: ['ASP.NET Core', 'Angular'],
    oneLiner: 'Fast password hashes, leaky login errors, or tokens left in localStorage make account takeovers easy.',
    problem: {
      headline: 'We hashed passwords with SHA256—why is that still unsafe?',
      samQuote:
        'I didn’t store plain-text passwords! I hashed them with SHA256, told users "Email not found" vs "Wrong password" to be helpful, and saved a 30-day JWT in Angular’s localStorage. Why did the security review flag all three?',
      plainExplanation:
        'Fast hashes like MD5 or SHA256 were built for speed, meaning a modern GPU can guess billions of passwords per second if your database leaks. Meanwhile, detailed login errors help attackers harvest valid emails, and storing long-lived tokens in `localStorage` leaves them exposed if any script runs on the page.',
      analogyTitle: 'A Fast Bike Lock With the Key Under the Mat',
      analogyText:
        'Using SHA256 for passwords is like locking your front door with a cheap 3-digit luggage lock that someone can spin through in seconds. Putting a 30-day JWT in `localStorage` is leaving a spare house key right under the doormat.',
      realWorldImpact: [
        'Leaked SHA256/MD5 password tables are cracked offline within hours using rainbow tables and GPUs.',
        'Detailed "Email not found" responses allow automated bots to build lists of valid customer emails.',
        'Stolen 30-day JWTs in `localStorage` give attackers persistent access that cannot easily be revoked.',
      ],
      vulnerableFlow: [
        {
          label: 'Login Endpoint',
          detail: 'Uses fast SHA256 without salt; leaks email existence',
          status: 'danger',
        },
        {
          label: 'JWT Issuance',
          detail: 'Issues 30-day non-revocable bearer token',
          status: 'danger',
        },
        {
          label: 'Angular localStorage',
          detail: 'Any JS on page can read and exfiltrate token',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Use slow salted hashing, generic errors, and HttpOnly refresh cookies',
      mayaQuote:
        'Let ASP.NET Core’s `PasswordHasher<T>` do the heavy lifting—it uses salted PBKDF2 automatically! Always return one generic `"Invalid email or password"` message, keep JWTs short-lived (15 minutes), and store refresh tokens in `HttpOnly` cookies instead of `localStorage`.',
      plainExplanation:
        'Slow, salted password hashing (`PasswordHasher<T>`, Argon2, or BCrypt) makes brute-force guessing painfully expensive even if a database backup leaks. Keeping short-lived access tokens in Angular memory and rotating refresh tokens via `HttpOnly; Secure` cookies shrinks the blast radius dramatically.',
      goldenRule: 'Use ASP.NET Core PasswordHasher<T> (never MD5/SHA256), return generic auth errors, and keep refresh tokens in HttpOnly cookies.',
      practicalSteps: [
        'Use `IPasswordHasher<User>` from `Microsoft.AspNetCore.Identity` (salted PBKDF2) instead of manual `SHA256` hashing.',
        'Return the exact same `401 Unauthorized` message whether the email doesn’t exist or the password is wrong, and add rate limiting on `/api/auth/login`.',
        'Keep JWT access tokens short-lived (10–15 min) in Angular memory, and send refresh tokens only inside `HttpOnly`, `Secure`, `SameSite=Strict` cookies.',
      ],
      securedFlow: [
        {
          label: 'Login Endpoint',
          detail: 'Verifies salted PBKDF2 hash; generic 401 on fail',
          status: 'safe',
        },
        {
          label: 'Token Issuance',
          detail: '15-min access JWT + HttpOnly refresh cookie',
          status: 'safe',
        },
        {
          label: 'Angular Client',
          detail: 'Access token stays in memory; cookie hidden from JS',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'auth-dotnet',
        stackLabel: 'ASP.NET Core Auth Service (C#)',
        language: 'csharp',
        fileName: 'Services/AuthService.cs',
        caption: 'Replace raw SHA256 and leaky error messages with PasswordHasher<User> and uniform failures.',
        vulnerableHighlights: [6, 9, 10, 12],
        fixedHighlights: [6, 8, 9, 12, 13, 14, 15],
        diffSummary:
          '`PasswordHasher<User>` uses a unique cryptographic salt per user and slow PBKDF2 iterations. Returning the same `null` / `401` prevents email enumeration.',
        vulnerableCode: `public async Task<AuthResult> LoginAsync(string email, string password)
{
    var user = await _db.Users.SingleOrDefaultAsync(u => u.Email == email);
    if (user is null)
        // DANGEROUS: Tells attackers which emails are registered
        return AuthResult.Fail("No account exists for that email.");

    // DANGEROUS: Fast unsalted SHA256 is trivial to crack offline
    var hash = Convert.ToBase64String(SHA256.HashData(Encoding.UTF8.GetBytes(password)));
    if (user.PasswordHash != hash)
        return AuthResult.Fail("Incorrect password.");

    return AuthResult.Success(CreateJwt(user, expiresInDays: 30));
}`,
        fixedCode: `public async Task<AuthResult> LoginAsync(string email, string password)
{
    var user = await _db.Users.SingleOrDefaultAsync(u => u.Email == email);
    if (user is null)
        return AuthResult.Fail("Invalid email or password.");

    // SAFE: Constant-time salted PBKDF2 verification
    var result = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, password);
    if (result == PasswordVerificationResult.Failed)
        return AuthResult.Fail("Invalid email or password.");

    // SAFE: Short-lived access token + HttpOnly refresh cookie set by controller
    var accessToken = CreateJwt(user, expiresInMinutes: 15);
    var refreshToken = await IssueRotatingRefreshTokenAsync(user.Id);
    return AuthResult.Success(accessToken, refreshToken);
}`,
      },
      {
        id: 'auth-angular',
        stackLabel: 'Angular Auth Store (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/auth/auth.service.ts',
        caption: 'Keep the short-lived access token in an in-memory signal rather than localStorage.',
        vulnerableHighlights: [5, 6],
        fixedHighlights: [4, 7, 8, 12],
        diffSummary:
          'Storing tokens in memory prevents persistence across tabs/XSS scraping, while `withCredentials: true` lets the browser handle the `HttpOnly` refresh cookie safely.',
        vulnerableCode: `login(credentials: LoginRequest) {
  return this.http.post<LoginResponse>('/api/auth/login', credentials).pipe(
    tap(res => {
      // DANGEROUS: Persists long-lived token where any script can read it
      localStorage.setItem('access_token', res.accessToken);
      localStorage.setItem('refresh_token', res.refreshToken);
    })
  );
}`,
        fixedCode: `// SAFE: Short-lived access token lives only in memory
private readonly accessTokenSignal = signal<string | null>(null);

login(credentials: LoginRequest) {
  return this.http
    .post<{ accessToken: string }>('/api/auth/login', credentials, {
      withCredentials: true, // Receives HttpOnly refresh cookie from API
    })
    .pipe(
      tap(res => this.accessTokenSignal.set(res.accessToken))
    );
}`,
      },
    ],
  },
  {
    id: 'sensitive-data-overposting',
    chapterNumber: '06',
    title: 'Sensitive Data Exposure & Over-Posting',
    shortTitle: 'Data Exposure & DTOs',
    owaspCode: 'A02: Data & API3',
    severity: 'High',
    layers: ['ASP.NET Core', 'EF Core', 'Angular'],
    oneLiner: 'Sending or accepting raw EF Core entity classes leaks secrets and lets users promote themselves to admin.',
    problem: {
      headline: 'How did a regular user set IsAdmin = true just by editing their profile?',
      samQuote:
        'To save time, I accepted my `User` EF Core entity right in `PUT /api/users/me` and returned the `User` entity from `GET`. Someone opened the Network tab, saw `passwordHash` and `isAdmin` in the JSON, and posted `"isAdmin": true` right back!',
      plainExplanation:
        'EF Core entity classes mirror your entire database table—including internal columns like `PasswordHash`, `IsAdmin`, or `AccountBalance`. When you bind an HTTP request directly to an EF Core entity (over-posting / mass assignment) or serialize it directly into a response, attackers can read hidden columns and overwrite fields your UI never intended to expose.',
      analogyTitle: 'Handing Over the Whole Filing Cabinet',
      analogyText:
        'Returning a raw EF Core entity is like handing a customer their entire HR folder—including payroll notes and security clearances—just so they can check the spelling of their home address, and handing them a pen to edit any page in it.',
      realWorldImpact: [
        'Privilege escalation: attackers add `"role": "Admin"` or `"isSubscribed": true` to profile update JSON.',
        'API responses accidentally leak `PasswordHash`, internal audit IDs, or private tokens to the browser.',
        'Database schema refactors accidentally break Angular clients or expose newly added private columns.',
      ],
      vulnerableFlow: [
        {
          label: 'Crafted JSON Payload',
          detail: '{ "displayName": "Sam", "isAdmin": true }',
          status: 'danger',
        },
        {
          label: 'ASP.NET Model Binder',
          detail: 'Binds directly into raw EF Core User entity',
          status: 'danger',
        },
        {
          label: 'EF Core SaveChanges',
          detail: 'Persists IsAdmin = true and returns PasswordHash',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Always put explicit Request & Response DTOs at your API boundary',
      mayaQuote:
        'Never let an EF Core entity cross your Web API boundary! Create small, explicit C# `record` DTOs for what users are allowed to send in and what they are allowed to read back. If `IsAdmin` isn’t on `UpdateProfileRequest`, the model binder completely ignores it.',
      plainExplanation:
        'Using dedicated Request DTOs and Response DTOs (with EF Core `.Select(...)` projections) gives you a strict allowlist at both ends of your API. You also improve database performance because SQL only selects the exact columns your Angular view needs.',
      goldenRule: 'Never accept or return EF Core entities in controllers—use dedicated Request and Response DTOs with .Select() projections.',
      practicalSteps: [
        'Create a dedicated input record (e.g., `UpdateProfileRequest(string DisplayName, string Bio)`) containing only user-editable fields.',
        'Explicitly copy only those allowed properties onto the tracked EF Core entity before calling `SaveChangesAsync()`.',
        'Project responses with `.Select(u => new UserProfileResponse(...))` so secrets like `PasswordHash` never even leave the database.',
      ],
      securedFlow: [
        {
          label: 'Crafted JSON Payload',
          detail: '{ "displayName": "Sam", "isAdmin": true }',
          status: 'neutral',
        },
        {
          label: 'UpdateProfileRequest DTO',
          detail: 'Only binds DisplayName; ignores isAdmin completely',
          status: 'safe',
        },
        {
          label: 'UserProfileResponse DTO',
          detail: 'Returns only public fields via EF .Select()',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'dto-dotnet',
        stackLabel: 'ASP.NET Core & EF Core (C#)',
        language: 'csharp',
        fileName: 'Controllers/ProfileController.cs',
        caption: 'Separate database entities from API contracts using strict C# record DTOs.',
        vulnerableHighlights: [4, 7, 8, 10],
        fixedHighlights: [1, 2, 7, 13, 14, 15, 19],
        diffSummary:
          '`UpdateProfileRequest` physically omits `IsAdmin` and `PasswordHash`, making over-posting impossible, and `UserProfileResponse` ensures private columns never serialize.',
        vulnerableCode: `[Authorize]
[HttpPut("me")]
// DANGEROUS: Binds raw EF entity directly from client JSON!
public async Task<IActionResult> UpdateProfile([FromBody] User updatedUser)
{
    // Overwrites IsAdmin, Role, Balance, or anything attacker sent
    _db.Users.Update(updatedUser);
    await _db.SaveChangesAsync();

    // DANGEROUS: Serializes PasswordHash & internal fields back to Angular
    return Ok(updatedUser);
}`,
        fixedCode: `public record UpdateProfileRequest([Required, StringLength(80)] string DisplayName, string? Bio);
public record UserProfileResponse(string Id, string DisplayName, string? Bio);

[Authorize]
[HttpPut("me")]
public async Task<ActionResult<UserProfileResponse>> UpdateProfile(
    [FromBody] UpdateProfileRequest request)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    var user = await _db.Users.FindAsync(userId);
    if (user is null) return NotFound();

    // SAFE: Explicitly map only user-editable fields
    user.DisplayName = request.DisplayName.Trim();
    user.Bio = request.Bio?.Trim();
    await _db.SaveChangesAsync();

    // SAFE: Return only intentional public fields
    return Ok(new UserProfileResponse(user.Id, user.DisplayName, user.Bio));
}`,
      },
      {
        id: 'dto-angular',
        stackLabel: 'Angular API Contract (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/profile/profile.models.ts',
        caption: 'Mirror your strict public DTOs in Angular so sensitive fields never enter frontend state.',
        vulnerableHighlights: [4, 5, 6],
        fixedHighlights: [2, 3, 4, 8, 9],
        diffSummary:
          'Separating read models from update payloads keeps Angular forms clean and aligned with your ASP.NET Core DTO contracts.',
        vulnerableCode: `// Anti-pattern: Mirroring the whole SQL table in Angular
export interface UserEntity {
  id: string;
  displayName: string;
  passwordHash?: string; // Should NEVER reach the browser
  isAdmin: boolean;      // Should NEVER be writable by profile form
}`,
        fixedCode: `// SAFE: Clean frontend contracts matching ASP.NET Core DTOs
export interface UserProfileResponse {
  id: string;
  displayName: string;
  bio: string | null;
}

export interface UpdateProfileRequest {
  displayName: string;
  bio: string | null;
}`,
      },
    ],
  },
  {
    id: 'security-misconfiguration',
    chapterNumber: '07',
    title: 'Security Misconfiguration & Permissive CORS',
    shortTitle: 'Misconfiguration & CORS',
    owaspCode: 'A05: Misconfiguration',
    severity: 'High',
    layers: ['ASP.NET Core', 'Angular'],
    oneLiner: 'Wildcard CORS rules and exposed production stack traces hand attackers a roadmap into your API.',
    problem: {
      headline: 'We fixed a CORS error in dev—why is it dangerous in production?',
      samQuote:
        'Angular couldn’t talk to my local Web API because of CORS, so I added `AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()` and left `UseDeveloperExceptionPage()` enabled so bugs are easy to debug. Why is that a security risk?',
      plainExplanation:
        'Overly permissive CORS policies tell browsers that *any* website on the internet is allowed to read responses from your API. Worse, leaving `UseDeveloperExceptionPage()` or Swagger exposed in production leaks stack traces, file paths, SQL query details, and library versions straight to attackers.',
      analogyTitle: 'Leaving the Blueprints Taped to an Open Back Door',
      analogyText:
        'Wildcard CORS is propping the office door open for anyone walking down the street. Showing production stack traces is taping your alarm wiring diagram right next to the keypad whenever a visitor triggers an error.',
      realWorldImpact: [
        'Untrusted websites can invoke and read responses from your internal or semi-private APIs.',
        'Production stack traces reveal exact EF Core table names, C# namespaces, and package versions.',
        'Exposed Swagger UI in production gives attackers a ready-made interactive menu of every endpoint.',
      ],
      vulnerableFlow: [
        {
          label: 'Any Untrusted Origin',
          detail: 'Calls your API; wildcard CORS approves access',
          status: 'danger',
        },
        {
          label: 'Unhandled API Error',
          detail: 'UseDeveloperExceptionPage() dumps full stack trace',
          status: 'danger',
        },
        {
          label: 'Attacker Reconnaissance',
          detail: 'Learns DB schema, versions, and internal routes',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Lock CORS to your exact Angular origin and hide internal errors',
      mayaQuote:
        'Treat dev conveniences strictly as dev-only! In ASP.NET Core, whitelist only your real Angular URLs from configuration, restrict Swagger and detailed errors to `IsDevelopment()`, and return clean RFC 7807 `ProblemDetails` in production.',
      plainExplanation:
        'Explicit origin allowlists ensure browsers only share API responses with your actual Angular domain. Meanwhile, `UseExceptionHandler()` logs the full stack trace privately on the server (where your team can read it) while sending a calm, generic error message to the caller.',
      goldenRule: 'Allowlist exact Angular origins in CORS and keep developer exception pages & Swagger strictly inside `IsDevelopment()`.',
      practicalSteps: [
        'Load allowed Angular origins from `appsettings.json` / environment variables and pass them to `policy.WithOrigins(allowedOrigins)`—never `AllowAnyOrigin()` with credentials.',
        'Wrap `UseDeveloperExceptionPage()` and `UseSwagger()` inside `if (app.Environment.IsDevelopment())`.',
        'Call `app.UseExceptionHandler()` and `app.UseHsts()` in production so callers only receive safe `ProblemDetails` JSON.',
      ],
      securedFlow: [
        {
          label: 'Verified Angular Origin',
          detail: 'Matches appsettings AllowedOrigins allowlist',
          status: 'safe',
        },
        {
          label: 'Production Error Handler',
          detail: 'Logs details privately; sends safe ProblemDetails',
          status: 'safe',
        },
        {
          label: 'Hardened API Surface',
          detail: 'Swagger disabled in prod; HTTPS + HSTS enforced',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'cors-dotnet',
        stackLabel: 'ASP.NET Core Startup (C#)',
        language: 'csharp',
        fileName: 'Program.cs',
        caption: 'Replace wildcard CORS and exposed stack traces with explicit allowlists and environment checks.',
        vulnerableHighlights: [4, 5, 11, 12],
        fixedHighlights: [2, 6, 7, 8, 9, 16, 17, 21, 22],
        diffSummary:
          'Origins are loaded from configuration via `WithOrigins(...)`, and Swagger/detailed exceptions only activate when `IsDevelopment()` is true.',
        vulnerableCode: `// DANGEROUS: Allows any website on the internet
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(p =>
        p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

// DANGEROUS: Leaks stack traces & full API surface in production
app.UseDeveloperExceptionPage();
app.UseSwagger();
app.UseSwaggerUI();
app.UseCors();`,
        fixedCode: `var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddProblemDetails();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy => policy
        .WithOrigins(allowedOrigins)
        .WithMethods("GET", "POST", "PUT", "DELETE")
        .WithHeaders("Authorization", "Content-Type", "X-XSRF-TOKEN"));
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseExceptionHandler(); // Safe RFC 7807 ProblemDetails
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseCors("AngularClient");`,
      },
      {
        id: 'cors-angular',
        stackLabel: 'Angular Environment & Error Handling (TypeScript)',
        language: 'typescript',
        fileName: 'src/environments/environment.prod.ts',
        caption: 'Point Angular production builds strictly to HTTPS APIs and display friendly user error messages.',
        vulnerableHighlights: [3, 4],
        fixedHighlights: [3, 4],
        diffSummary:
          'Never leave `http://` endpoints or verbose debug error flags enabled in Angular production environment configs.',
        vulnerableCode: `export const environment = {
  production: true,
  apiUrl: 'http://api.example.com', // Unencrypted HTTP!
  showRawServerErrors: true,        // Leaks backend details in UI
};`,
        fixedCode: `export const environment = {
  production: true,
  apiUrl: 'https://api.example.com', // Strict HTTPS origin
  showRawServerErrors: false,        // Friendly error copy only
};`,
      },
    ],
  },
  {
    id: 'ssrf',
    chapterNumber: '08',
    title: 'Server-Side Request Forgery (SSRF)',
    shortTitle: 'SSRF Protection',
    owaspCode: 'A10: SSRF',
    severity: 'High',
    layers: ['ASP.NET Core', 'Angular'],
    oneLiner: 'Tricking your Web API’s HttpClient into fetching internal cloud metadata or private intranet URLs.',
    problem: {
      headline: 'Why is letting users import an avatar from a URL dangerous?',
      samQuote:
        'We added an "Import Avatar from URL" box in Angular and had ASP.NET Core fetch it with `HttpClient.GetByteArrayAsync(url)`. During testing, someone passed `http://169.254.169.254/latest/meta-data` and our server fetched its own cloud credentials!',
      plainExplanation:
        'Server-Side Request Forgery (SSRF) happens when your backend fetches a URL supplied by a user without checking where it points. Because your ASP.NET Core server lives *inside* your private network or cloud VPC, an attacker can use your server as a proxy to reach internal admin panels, localhost services, or cloud metadata endpoints that are unreachable from the public internet.',
      analogyTitle: 'Asking the Security Guard to Fetch a Box From the Vault',
      analogyText:
        'An outsider can’t walk into your back office. But if the receptionist blindly fetches whatever address a visitor writes on a slip of paper, the visitor can just write "Vault Room B" and have the receptionist bring the contents straight to the lobby.',
      realWorldImpact: [
        'Attackers steal cloud IAM credentials from `169.254.169.254` (AWS/GCP/Azure metadata endpoints).',
        'Internal microservices running on `localhost` or `10.0.0.x` become exposed to external attackers.',
        'Open HTTP redirects (`302`) can bounce an initially safe URL right back to a private IP address.',
      ],
      vulnerableFlow: [
        {
          label: 'User URL Field',
          detail: 'Submits http://169.254.169.254/latest/meta-data',
          status: 'danger',
        },
        {
          label: 'ASP.NET HttpClient',
          detail: 'Fetches raw URL from inside private VPC',
          status: 'danger',
        },
        {
          label: 'Cloud Metadata / Intranet',
          detail: 'Returns internal secrets back to caller',
          status: 'danger',
        },
      ],
    },
    solution: {
      headline: 'Allowlist trusted hosts, enforce HTTPS, and block private IPs',
      mayaQuote:
        'Never hand a user-typed URL straight to `HttpClient`! Best case, accept a direct file upload instead of a URL. If you must fetch remote URLs, enforce `https://`, check the hostname against a strict allowlist, disable automatic redirects, and verify the resolved IP isn’t private or loopback.',
      plainExplanation:
        'Validating the parsed `Uri` scheme (`https`), verifying the domain against an explicit allowlist, rejecting resolved private/loopback IP ranges (like `127.0.0.1`, `10.x.x.x`, `169.254.x.x`), and turning off `AllowAutoRedirect` closes both direct and redirect-based SSRF attacks.',
      goldenRule: 'Prefer direct file uploads over server-fetched URLs. When fetching URLs, enforce HTTPS, allowlisted hosts, no auto-redirects, and public-only IPs.',
      practicalSteps: [
        'Parse with `Uri.TryCreate` and require `uri.Scheme == Uri.UriSchemeHttps` and standard port `443`.',
        'Match `uri.Host` against an explicit allowlist of trusted hosts (e.g., `avatars.githubusercontent.com`, `cdn.gravatar.com`).',
        'Disable `AllowAutoRedirect = false` on `SocketsHttpHandler` and verify DNS-resolved IP addresses are not loopback, link-local (`169.254.x.x`), or RFC 1918 private ranges.',
      ],
      securedFlow: [
        {
          label: 'User URL Field',
          detail: 'Submits http://169.254.169.254/...',
          status: 'neutral',
        },
        {
          label: 'ASP.NET URL Guard',
          detail: 'Blocks non-HTTPS, non-allowlisted & private IPs',
          status: 'safe',
        },
        {
          label: 'Internal Network',
          detail: 'Never contacted; API returns 400 Bad Request',
          status: 'safe',
        },
      ],
    },
    codeComparisons: [
      {
        id: 'ssrf-dotnet',
        stackLabel: 'ASP.NET Core Web API (C#)',
        language: 'csharp',
        fileName: 'Controllers/AvatarImportController.cs',
        caption: 'Validate scheme, allowlisted domain, and resolved IP addresses before calling HttpClient.',
        vulnerableHighlights: [5, 6],
        fixedHighlights: [2, 8, 9, 10, 12, 13, 14, 15, 18],
        diffSummary:
          'Explicit HTTPS + host allowlisting + DNS private-IP checks stop attackers from pivoting into cloud metadata or internal services.',
        vulnerableCode: `[Authorize]
[HttpPost("import-url")]
public async Task<IActionResult> ImportAvatar([FromBody] AvatarUrlDto dto)
{
    // DANGEROUS: Server fetches ANY URL—including http://169.254.169.254!
    var bytes = await _httpClient.GetByteArrayAsync(dto.ImageUrl);
    await _avatarStore.SaveAsync(User, bytes);
    return Ok();
}`,
        fixedCode: `private static readonly HashSet<string> AllowedHosts =
    new(StringComparer.OrdinalIgnoreCase) { "cdn.gravatar.com", "avatars.githubusercontent.com" };

[Authorize]
[HttpPost("import-url")]
public async Task<IActionResult> ImportAvatar([FromBody] AvatarUrlDto dto)
{
    if (!Uri.TryCreate(dto.ImageUrl, UriKind.Absolute, out var uri) ||
        uri.Scheme != Uri.UriSchemeHttps ||
        !AllowedHosts.Contains(uri.Host))
    {
        return BadRequest("Only HTTPS avatars from approved providers are allowed.");
    }

    var addresses = await Dns.GetHostAddressesAsync(uri.Host);
    if (addresses.Length == 0 || addresses.Any(IsPrivateOrLoopback))
        return BadRequest("Destination host resolved to a restricted network.");

    // SAFE: Named HttpClient configured with AllowAutoRedirect = false & 2MB cap
    var client = _httpClientFactory.CreateClient("SafeExternalFetch");
    var bytes = await client.GetByteArrayAsync(uri);
    await _avatarStore.SaveAsync(User, bytes);
    return Ok();
}`,
      },
      {
        id: 'ssrf-angular',
        stackLabel: 'Angular Avatar Picker (TypeScript)',
        language: 'typescript',
        fileName: 'src/app/profile/avatar-upload.component.ts',
        caption: 'Eliminate arbitrary URL fetching on the frontend by using direct file uploads.',
        vulnerableHighlights: [3, 4],
        fixedHighlights: [3, 4, 5, 6, 7],
        diffSummary:
          'Uploading the image directly from the user’s browser with `FormData` removes the need for your backend to fetch untrusted third-party URLs altogether.',
        vulnerableCode: `importFromUrl(rawUrl: string) {
  // Encourages backend SSRF by asking the server to fetch arbitrary URLs
  return this.http.post('/api/avatar/import-url', { imageUrl: rawUrl });
}`,
        fixedCode: `uploadAvatarFile(file: File) {
  // SAFE: Browser uploads validated image bytes directly; no server fetch
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Please choose a PNG, JPEG, or WebP image.');
  }
  const form = new FormData();
  form.append('avatar', file);
  return this.http.post('/api/avatar/upload', form);
}`,
      },
    ],
  },
];
