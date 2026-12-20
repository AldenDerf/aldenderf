import type {
  Certification,
  ExperienceItem,
  PortfolioData,
  ProfileInfo,
  Project,
  SkillCategory,
  SocialChannel,
} from "@/data/portfolio";

export type PortfolioValidationResult =
  | { ok: true; data: PortfolioData }
  | { ok: false; error: string; details: string[] };

const ROOT_KEYS = new Set([
  "profile",
  "projects",
  "experience",
  "skills",
  "certifications",
  "channels",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasInvalidTextCodeUnits(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 0) return true;
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < value.length ? value.charCodeAt(i + 1) : 0;
      if (next < 0xdc00 || next > 0xdfff) return true;
      i++;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

function validateString(
  value: unknown,
  path: string,
  errors: string[],
  options: { required?: boolean; maxLength?: number } = {}
): string {
  const { required = false, maxLength = 4000 } = options;
  if (typeof value !== "string") {
    errors.push(`${path} must be a string.`);
    return "";
  }
  if (hasInvalidTextCodeUnits(value)) {
    errors.push(`${path} contains invalid Unicode or NUL characters.`);
    return "";
  }
  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    errors.push(`${path} is required.`);
  }
  if (trimmed.length > maxLength) {
    errors.push(`${path} exceeds maximum length of ${maxLength} characters.`);
  }
  return trimmed;
}

function validateOptionalString(
  value: unknown,
  path: string,
  errors: string[],
  maxLength = 4000
): string | undefined {
  if (value === undefined) return undefined;
  return validateString(value, path, errors, { required: false, maxLength });
}

function validateSafeUrl(
  value: unknown,
  path: string,
  errors: string[],
  options: {
    allowEmpty?: boolean;
    allowRelativePath?: boolean;
    allowMailto?: boolean;
  } = {}
): string {
  const {
    allowEmpty = true,
    allowRelativePath = false,
    allowMailto = false,
  } = options;

  const trimmed = validateString(value, path, errors, {
    required: !allowEmpty,
    maxLength: 2048,
  });

  if (!trimmed) {
    return "";
  }

  if (allowRelativePath && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = ["http:", "https:"];
    if (allowMailto) allowedProtocols.push("mailto:");

    if (!allowedProtocols.includes(parsed.protocol)) {
      errors.push(`${path} uses an unsupported URL protocol.`);
      return "";
    }
    if (parsed.username || parsed.password) {
      errors.push(`${path} must not contain embedded credentials.`);
      return "";
    }
    return trimmed;
  } catch {
    errors.push(`${path} must be a valid URL.`);
    return "";
  }
}

function validateStringArray(
  value: unknown,
  path: string,
  errors: string[],
  maxItems = 100
): string[] {
  if (!Array.isArray(value)) {
    errors.push(`${path} must be an array of strings.`);
    return [];
  }
  if (value.length > maxItems) {
    errors.push(`${path} exceeds maximum of ${maxItems} items.`);
    return [];
  }
  return value.map((item, idx) =>
    validateString(item, `${path}[${idx}]`, errors, {
      required: false,
      maxLength: 2000,
    })
  );
}

function validateProfile(value: unknown, errors: string[]): ProfileInfo | null {
  if (!isPlainObject(value)) {
    errors.push("profile must be an object.");
    return null;
  }

  if (typeof value.isAvailable !== "boolean") {
    errors.push("profile.isAvailable must be a boolean.");
  }

  return {
    name: validateString(value.name, "profile.name", errors, {
      required: true,
      maxLength: 200,
    }),
    title: validateString(value.title, "profile.title", errors, {
      required: false,
      maxLength: 300,
    }),
    headline: validateString(value.headline, "profile.headline", errors, {
      required: true,
      maxLength: 300,
    }),
    subtitle: validateString(value.subtitle, "profile.subtitle", errors, {
      required: false,
      maxLength: 1000,
    }),
    statusBadge: validateString(value.statusBadge, "profile.statusBadge", errors, {
      required: false,
      maxLength: 200,
    }),
    isAvailable: Boolean(value.isAvailable),
    email: validateString(value.email, "profile.email", errors, {
      required: false,
      maxLength: 320,
    }),
    github: validateSafeUrl(value.github, "profile.github", errors, {
      allowEmpty: true,
    }),
    linkedin: validateSafeUrl(value.linkedin, "profile.linkedin", errors, {
      allowEmpty: true,
    }),
    resumeUrl: validateSafeUrl(value.resumeUrl, "profile.resumeUrl", errors, {
      allowEmpty: true,
      allowRelativePath: true,
    }),
    avatarLight: validateSafeUrl(value.avatarLight, "profile.avatarLight", errors, {
      allowEmpty: true,
      allowRelativePath: true,
    }),
    avatarDark: validateSafeUrl(value.avatarDark, "profile.avatarDark", errors, {
      allowEmpty: true,
      allowRelativePath: true,
    }),
    bio: validateStringArray(value.bio, "profile.bio", errors, 20),
  };
}

function validateProjects(value: unknown, errors: string[]): Project[] {
  if (!Array.isArray(value)) {
    errors.push("projects must be an array.");
    return [];
  }
  if (value.length > 100) {
    errors.push("projects exceeds maximum of 100 items.");
    return [];
  }

  return value.map((item, idx) => {
    const path = `projects[${idx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${path} must be an object.`);
      return {
        id: "",
        title: "",
        description: "",
        techStack: [],
        highlights: [],
      };
    }

    if (item.featured !== undefined && typeof item.featured !== "boolean") {
      errors.push(`${path}.featured must be a boolean.`);
    }

    const project: Project = {
      id: validateString(item.id, `${path}.id`, errors, {
        required: true,
        maxLength: 120,
      }),
      title: validateString(item.title, `${path}.title`, errors, {
        required: true,
        maxLength: 300,
      }),
      description: validateString(item.description, `${path}.description`, errors, {
        required: true,
        maxLength: 2000,
      }),
      techStack: validateStringArray(item.techStack, `${path}.techStack`, errors, 50),
      highlights: validateStringArray(item.highlights, `${path}.highlights`, errors, 50),
    };

    const context = validateOptionalString(item.context, `${path}.context`, errors, 300);
    if (context !== undefined) project.context = context;

    const status = validateOptionalString(item.status, `${path}.status`, errors, 200);
    if (status !== undefined) project.status = status;

    const problem = validateOptionalString(item.problem, `${path}.problem`, errors, 2000);
    if (problem !== undefined) project.problem = problem;

    const solution = validateOptionalString(item.solution, `${path}.solution`, errors, 2000);
    if (solution !== undefined) project.solution = solution;

    if (item.deployment !== undefined) {
      project.deployment = validateStringArray(
        item.deployment,
        `${path}.deployment`,
        errors,
        30
      );
    }

    if (item.liveUrl !== undefined) {
      project.liveUrl = validateSafeUrl(item.liveUrl, `${path}.liveUrl`, errors, {
        allowEmpty: true,
      });
    }

    if (item.githubUrl !== undefined) {
      project.githubUrl = validateSafeUrl(item.githubUrl, `${path}.githubUrl`, errors, {
        allowEmpty: true,
      });
    }

    if (typeof item.featured === "boolean") {
      project.featured = item.featured;
    }

    return project;
  });
}

function validateExperience(value: unknown, errors: string[]): ExperienceItem[] {
  if (!Array.isArray(value)) {
    errors.push("experience must be an array.");
    return [];
  }
  if (value.length > 100) {
    errors.push("experience exceeds maximum of 100 items.");
    return [];
  }

  return value.map((item, idx) => {
    const path = `experience[${idx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${path} must be an object.`);
      return {
        id: "",
        role: "",
        company: "",
        period: "",
        description: "",
        highlights: [],
        skills: [],
      };
    }

    const exp: ExperienceItem = {
      id: validateString(item.id, `${path}.id`, errors, {
        required: true,
        maxLength: 120,
      }),
      role: validateString(item.role, `${path}.role`, errors, {
        required: true,
        maxLength: 300,
      }),
      company: validateString(item.company, `${path}.company`, errors, {
        required: true,
        maxLength: 300,
      }),
      period: validateString(item.period, `${path}.period`, errors, {
        required: false,
        maxLength: 200,
      }),
      description: validateString(item.description, `${path}.description`, errors, {
        required: false,
        maxLength: 2000,
      }),
      highlights: validateStringArray(item.highlights, `${path}.highlights`, errors, 50),
      skills: validateStringArray(item.skills, `${path}.skills`, errors, 50),
    };

    const location = validateOptionalString(item.location, `${path}.location`, errors, 200);
    if (location !== undefined) exp.location = location;

    return exp;
  });
}

function validateSkills(value: unknown, errors: string[]): SkillCategory[] {
  if (!Array.isArray(value)) {
    errors.push("skills must be an array.");
    return [];
  }
  if (value.length > 50) {
    errors.push("skills exceeds maximum of 50 categories.");
    return [];
  }

  return value.map((item, idx) => {
    const path = `skills[${idx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${path} must be an object.`);
      return { title: "", description: "", skills: [] };
    }

    return {
      title: validateString(item.title, `${path}.title`, errors, {
        required: true,
        maxLength: 200,
      }),
      description: validateString(item.description, `${path}.description`, errors, {
        required: false,
        maxLength: 1000,
      }),
      skills: validateStringArray(item.skills, `${path}.skills`, errors, 100),
    };
  });
}

function validateCertifications(value: unknown, errors: string[]): Certification[] {
  if (!Array.isArray(value)) {
    errors.push("certifications must be an array.");
    return [];
  }
  if (value.length > 100) {
    errors.push("certifications exceeds maximum of 100 items.");
    return [];
  }

  return value.map((item, idx) => {
    const path = `certifications[${idx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${path} must be an object.`);
      return { id: "", name: "", issuer: "", issueDate: "" };
    }

    const cert: Certification = {
      id: validateString(item.id, `${path}.id`, errors, {
        required: true,
        maxLength: 120,
      }),
      name: validateString(item.name, `${path}.name`, errors, {
        required: true,
        maxLength: 300,
      }),
      issuer: validateString(item.issuer, `${path}.issuer`, errors, {
        required: true,
        maxLength: 300,
      }),
      issueDate: validateString(item.issueDate, `${path}.issueDate`, errors, {
        required: false,
        maxLength: 100,
      }),
    };

    const credentialId = validateOptionalString(
      item.credentialId,
      `${path}.credentialId`,
      errors,
      200
    );
    if (credentialId !== undefined) cert.credentialId = credentialId;

    if (item.verificationUrl !== undefined) {
      cert.verificationUrl = validateSafeUrl(
        item.verificationUrl,
        `${path}.verificationUrl`,
        errors,
        { allowEmpty: true }
      );
    }

    if (item.skills !== undefined) {
      cert.skills = validateStringArray(item.skills, `${path}.skills`, errors, 50);
    }

    return cert;
  });
}

function validateChannels(value: unknown, errors: string[]): SocialChannel[] {
  if (!Array.isArray(value)) {
    errors.push("channels must be an array.");
    return [];
  }
  if (value.length > 50) {
    errors.push("channels exceeds maximum of 50 items.");
    return [];
  }

  return value.map((item, idx) => {
    const path = `channels[${idx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${path} must be an object.`);
      return { id: "", name: "", url: "", icon: "globe", enabled: false };
    }

    if (typeof item.enabled !== "boolean") {
      errors.push(`${path}.enabled must be a boolean.`);
    }

    return {
      id: validateString(item.id, `${path}.id`, errors, {
        required: true,
        maxLength: 120,
      }),
      name: validateString(item.name, `${path}.name`, errors, {
        required: true,
        maxLength: 200,
      }),
      url: validateSafeUrl(item.url, `${path}.url`, errors, {
        allowEmpty: false,
        allowMailto: true,
      }),
      icon: validateString(item.icon, `${path}.icon`, errors, {
        required: true,
        maxLength: 60,
      }),
      enabled: Boolean(item.enabled),
    };
  });
}

export function validatePortfolioPayload(
  payload: unknown
): PortfolioValidationResult {
  if (!isPlainObject(payload)) {
    return {
      ok: false,
      error: "Portfolio payload must be a JSON object.",
      details: ["Request body must be a JSON object."],
    };
  }

  const errors: string[] = [];

  for (const key of Object.keys(payload)) {
    if (!ROOT_KEYS.has(key)) {
      errors.push(`Unexpected top-level field: ${key}`);
    }
  }

  const profile = validateProfile(payload.profile, errors);
  const projects = validateProjects(payload.projects, errors);
  const experience = validateExperience(payload.experience, errors);
  const skills = validateSkills(payload.skills, errors);
  const certifications = validateCertifications(
    payload.certifications ?? [],
    errors
  );
  const channels = validateChannels(payload.channels, errors);

  if (errors.length > 0 || !profile) {
    return {
      ok: false,
      error: "Invalid portfolio payload.",
      details: errors,
    };
  }

  return {
    ok: true,
    data: {
      profile,
      projects,
      experience,
      skills,
      certifications,
      channels,
    },
  };
}
