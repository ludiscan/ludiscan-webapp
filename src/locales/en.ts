/**
 * English translations
 */

export const en = {
  // Common
  common: {
    loading: 'Loading...',
    processing: 'Processing...',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    create: 'Create',
    update: 'Update',
    edit: 'Edit',
    save: 'Save',
    done: 'Done',
    or: 'or',
    never: 'Never',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    description: 'Description',
  },

  // Landing page
  landing: {
    description: 'An analysis tool that overlays gameplay logs on 3D/2D maps.',
    start: 'Get started',
    docs: 'Docs',
    github: 'GitHub',
    login: 'Sign in',
    navLabel: 'Site',
  },

  // Login page
  login: {
    title: 'Ludiscan Account',
    description: 'Sign in to manage all Ludiscan services and heatmap tools.',
    continueWithGoogle: 'Continue with Google',
    signIn: 'Sign in',
    emailPlaceholder: 'example@email.com',
    passwordPlaceholder: 'password',
    success: 'Login success',
    errorEmptyFields: 'Please enter email and password',
    forgotPassword: 'Forgot your password?',
    noAccount: "Don't have an account?",
    signUpHere: 'Sign up',
  },

  // Signup page
  signup: {
    title: 'Create an account',
    description: 'Join Ludiscan to start tracking and analyzing your game data.',
    signUpWithGoogle: 'Sign up with Google',
    emailStep: {
      title: 'Enter your email',
      submit: 'Send verification code',
      sending: 'Sending...',
      sent: 'Verification code sent. Please check your inbox.',
      alreadyRegistered: 'This email is already registered.',
      errorRequired: 'Please enter your email',
      errorGeneric: 'Failed to send verification code',
    },
    codeStep: {
      title: 'Verify your email',
      codeLabel: 'Verification code (6 digits)',
      codePlaceholder: '123456',
      passwordLabel: 'Password',
      passwordPlaceholder: 'password (8+ characters)',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'confirm password',
      submit: 'Create account',
      submitting: 'Creating...',
      errorRequired: 'Please fill in all fields',
      errorMismatch: 'Passwords do not match',
      errorTooShort: 'Password must be at least 8 characters',
      errorInvalidCode: 'Invalid or expired verification code',
      errorGeneric: 'Failed to create account',
    },
    backToLogin: 'Already have an account? Sign in',
    success: 'Account created successfully',
    disabled: 'New sign-ups are currently not being accepted.',
  },

  // Password Reset
  passwordReset: {
    request: {
      title: 'Reset your password',
      description: "Enter your account email and we'll send you a link to set a new password.",
      submit: 'Send reset link',
      sending: 'Sending...',
      sent: "If an account exists for that address, we've sent a reset link. Please check your inbox.",
      backToLogin: 'Back to sign in',
      errorRequired: 'Please enter your email',
      errorGeneric: 'Failed to send reset email',
    },
    confirm: {
      title: 'Set a new password',
      description: 'Enter and confirm your new password.',
      newPassword: 'New password',
      confirmPassword: 'Confirm new password',
      submit: 'Update password',
      submitting: 'Updating...',
      success: 'Password updated. Please sign in with your new password.',
      backToLogin: 'Back to sign in',
      errorRequired: 'Please fill in all fields',
      errorMismatch: 'Passwords do not match',
      errorTooShort: 'Password must be at least 8 characters',
      errorInvalidToken: 'This reset link is invalid or has expired. Please request a new one.',
      errorGeneric: 'Failed to update password',
      missingToken: 'Reset token is missing from the URL. Please open the link from the email again.',
    },
  },

  // Home/Dashboard page
  home: {
    title: 'Home',
    projects: 'Projects',
    createProject: 'Create New Project',
    searchPlaceholder: 'Search by project name...',
    sortOptions: {
      createdDesc: 'Created date (newest)',
      createdAsc: 'Created date (oldest)',
      nameAsc: 'Project name (A-Z)',
      nameDesc: 'Project name (Z-A)',
      updatedDesc: 'Updated (newest)',
      updatedAsc: 'Updated (oldest)',
    },
    listView: 'List View',
    cardView: 'Card View',
    loadingProjects: 'Loading projects...',
    fetchError: 'Failed to fetch projects. Please retry.',
    noProjects: 'No projects',
    listUpdated: 'Project list updated',
  },

  // Profile page
  profile: {
    title: 'Profile',
    basicInfo: 'Basic Information',
    loadingUser: 'Loading user information...',
    userNotAvailable: 'User information not available',
    userId: 'User ID',
    passwordUpdate: {
      title: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm New Password',
      submit: 'Update Password',
      hint: 'New password must be at least 8 characters.',
      success: 'Password updated',
      forgotPassword: 'Forgot your current password? Send a reset link instead.',
      errorRequired: 'Please fill in all fields',
      errorMismatch: 'New passwords do not match',
      errorTooShort: 'New password must be at least 8 characters',
      errorUnauthorized: 'Current password is incorrect',
      errorGeneric: 'Failed to update password',
    },
    passwordSetup: {
      title: 'Set Password',
      hint: 'You signed in with OAuth and have no password set yet. You can set your initial password (8+ characters).',
      submit: 'Set Password',
      success: 'Password set',
    },
  },

  // Security page
  security: {
    title: 'Security Settings',
    passwordManagement: 'Password Management',
    twoFactorAuth: 'Two-Factor Authentication',
    sessionManagement: 'Session Management',
    loginHistory: 'Login History',
    securityInfo: 'Security Information',
    futureUpdate: 'This feature will be available in a future update.',
    apiKeySecurity: 'Keep your API keys secure',
    suspiciousActivity: 'If you notice suspicious activity, change your password immediately',
  },

  // API Keys page
  apiKeys: {
    title: 'API Keys',
    createKey: '+ Create Key',
    loading: 'Loading API keys...',
    fetchError: 'Failed to fetch API keys',
    noApiKeys: 'No API keys',
    enterName: 'Please enter API key name',
    created: 'API key created',
    deleted: 'API key deleted',
    projectAccessUpdated: 'Project access updated',
  },

  // Project Details
  projectDetails: {
    title: 'Project Details',
    sessions: 'Sessions',
    members: 'Members',
    apiKeys: 'API Keys',
    notFound: 'Project not found',
  },

  // Sessions Tab
  sessions: {
    searchPlaceholder: 'Search by session name, device ID, platform...',
    loading: 'Loading sessions...',
    fetchError: 'Failed to fetch sessions',
    noSessions: 'No sessions',
  },

  // Session Menu
  session: {
    copyEmbedUrl: 'Copy Embed URL',
    embedUrlCopied: 'Embed URL copied to clipboard',
    embedUrlFailed: 'Failed to get Embed URL',
    embedUrlModalTitle: 'Generate Embed URL',
    embedUrlSessionLabel: 'Session',
    embedUrlExpirationLabel: 'Select Expiration Time',
    embedUrlPreset1h: '1 Hour',
    embedUrlPreset4h: '4 Hours',
    embedUrlPreset24h: '24 Hours',
    embedUrlPreset7d: '7 Days',
    embedUrlCustomLabel: 'Custom...',
    embedUrlCustomHelper: 'Maximum: 1 year from now',
    embedUrlGenerate: 'Generate',
    embedUrlGenerating: 'Generating...',
    embedUrlValidationRequired: 'Please select a date and time',
    embedUrlValidationFuture: 'Expiration must be in the future',
    embedUrlValidationMaxYear: 'Maximum expiration is 1 year from now',
    embedUrlGeneratedLabel: 'Generated URL',
    embedUrlCopyButton: 'Copy',
    embedUrlCopyHint: 'Tap URL to select or press copy button',
    embedUrlCopyFallback: 'Please select the URL and copy manually',
  },

  // Session Form Modal
  sessionForm: {
    editTitle: 'Edit Session',
    sessionName: 'Session Name',
    deviceId: 'Device ID',
    platform: 'Platform',
    appVersion: 'App Version',
    sessionUpdated: 'Session updated successfully',
    updateFailed: 'Failed to update session',
  },

  // Session Delete Modal
  sessionDelete: {
    title: 'Delete Session',
    confirmMessage: 'Are you sure you want to delete session "{name}"?',
    warning: 'Deleted sessions cannot be restored. All related data will be deleted.',
    sessionDeleted: 'Session deleted successfully',
    deleteFailed: 'Failed to delete session',
  },

  // Members Tab
  members: {
    addMember: '+ Add Member',
    emailAddress: 'Email Address',
    role: 'Role',
    emailPlaceholder: 'member@example.com',
    loading: 'Loading members...',
    fetchError: 'Failed to fetch members',
    noMembers: 'No members',
    enterEmail: 'Please enter email address',
    added: 'Member added',
    deleted: 'Member deleted',
  },

  // Project Form Modal
  projectForm: {
    createTitle: 'Create New Project',
    editTitle: 'Edit Project',
    projectName: 'Project Name',
    namePlaceholder: 'Enter project name...',
    descriptionPlaceholder: 'Enter project description...',
    mode2D: '2D Mode',
    enterName: 'Please enter project name',
    enterDescription: 'Please enter description',
    projectCreated: 'Project created',
    projectUpdated: 'Project updated',
  },

  // API Key Modals
  apiKeyCreate: {
    title: 'Create API Key',
    keyName: 'Key Name',
    namePlaceholder: 'e.g., Production API Key',
    creating: 'Creating...',
    successMessage: 'API Key created successfully!',
    warning: "Make sure to copy your API key now. You won't be able to see it again!",
    yourApiKey: 'Your API Key',
    copyTooltip: 'Copy to clipboard',
  },

  apiKeyDetail: {
    title: 'API Key Details',
    keyId: 'Key ID',
    created: 'Created',
    lastUsed: 'Last Used',
    projects: 'Projects',
    noProjects: 'No projects assigned',
  },

  apiKeyDelete: {
    title: 'Delete API Key',
    confirmMessage: 'Are you sure you want to delete API key "{name}"?',
    warning: 'Deleted API keys cannot be used again.',
    deleting: 'Deleting...',
  },

  // Heatmap Viewer
  heatmap: {
    general: {
      heatmap: 'Heatmap',
      notSelected: 'Not selected',
      select: 'Select',
      view: 'View',
      resetToInitial: 'Reset to initial',
      sessionFilter: 'Select',
      clearFilter: 'Clear Filter',
      filterBySession: 'by Session #{id}',
      filteringBySession: 'by Session {id}',
      backgroundImage: 'Background',
      change: 'Change',
      remove: 'Remove',
      backgroundScale: 'Background Scale',
      backgroundXPosition: 'Background X Position',
      backgroundYPosition: 'Background Y Position',
      displayOptions: 'Display Options',
      upVector: 'Up Vector',
      scale: 'Scale',
      showHeatmap: 'Heatmap',
      opacity: 'Opacity',
      type: 'Type',
      minThreshold: 'Display Threshold',
      colorScale: 'Color Scale',
      reload: 'Reload',
    },

    info: {
      projectId: 'Project ID',
      name: 'Name',
      mode: 'Mode',
      description: 'Description',
      export: 'Export',
      projectSection: 'Project Info',
      productSection: 'Application Info',
      version: 'Version',
      author: 'Author',
      documentation: 'Documentation',
      sourceCode: 'Source Code',
      viewOrg: 'GitHub Org',
      viewSource: 'View on GitHub',
      noDescription: 'No description',
    },

    map: {
      disabledMessage: 'Map visualization is only available in 3D mode.',
      switchMessage: 'Switch to 3D mode using the toggle button in the toolbar.',
      visualizeMap: 'Visualize Map',
      addWaypoint: 'Add Waypoint',
    },

    routeCoach: {
      title: 'Route Coach v2',
      generate: 'Generate Improvement Routes',
      generating: 'Generating…',
      generateTooltip: 'Generate improvement routes for project',
      forceTooltip: 'Force regenerate by deleting existing task',
      generatingStatus: 'Generating improvement routes…',
      completedStatus: 'Route generation completed (Clusters: {clusters}, Routes: {routes})',
      failedStatus: 'Generation failed: {error}',
      statusPending: 'Pending',
      statusProcessing: 'Processing',
      statusCompleted: 'Completed',
      statusFailed: 'Failed',
    },

    quickToolbar: {
      fit: 'Fit (0)',
      oneToOne: '1:1',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
    },

    settings: {
      title: 'Settings',
      language: 'Language',
      theme: 'Theme',
      themeMode: 'Mode',
      light: 'Light',
      dark: 'Dark',
    },

    hotspot: {
      visible: 'Visible',
      cellRadius: 'Cell Radius',
      displayCount: 'Display Count',
      duplication: 'Duplication',
    },

    eventLog: {
      title: 'Event Log',
      filter: 'Filter',
      player: 'Player',
      keys: 'Event Log Keys',
    },

    fieldObject: {
      title: 'Field Objects',
      visible: 'Visible',
      hvqlQuery: 'HVQL Query',
      types: 'Object Types',
    },

    timeline: {
      visibility: 'Visibility',
      session: 'Session',
      player: 'Player',
      viewSessionDetails: 'View Session Details',
      selectProjectAndSession: 'Please select project and session',
      filterQuery: 'Filter Query',
      search: 'Search',
      vqlGuideTitle: 'VQL Guide (Heatmap View Query Language)',
    },

    aggregation: {
      title: 'Aggregation',
      filter: 'Filter',
      clearFilter: 'Clear Filter',
      platform: 'Platform',
      all: 'All',
      appVersion: 'App Version',
      status: 'Status',
      playing: 'Playing',
      finished: 'Finished',
      showAdvancedFilters: 'Show Advanced Filters',
      hideAdvancedFilters: 'Hide Advanced Filters',
      startDateFrom: 'Start Date (From)',
      startDateTo: 'Start Date (To)',
      metadataKey: 'Metadata Key',
      selectPlaceholder: 'Select...',
      metadataValue: 'Metadata Value',
      valuePlaceholder: 'Enter value...',
      queryFilter: 'Query Filter',
      queryExample: 'e.g., platform:Android is:finished',
      selectNumericField: 'Select numeric field to aggregate',
      selectFieldPlaceholder: 'Select field...',
      add: 'Add',
      noNumericFields: 'No numeric fields available',
      selectedFields: 'Selected Fields',
      clear: 'Clear',
      removeField: 'Remove',
      aggregating: 'Aggregating...',
      runAggregation: 'Run Aggregation',
      filterApplied: '* Filter conditions will be applied',
      results: 'Results',
      total: 'Total',
      fieldAggregation: 'Field Aggregation',
      field: 'Field',
      count: 'Count',
      sum: 'Sum',
      avg: 'Average',
      min: 'Min',
      max: 'Max',
    },

    more: {
      allFeatures: 'All Features',
    },
  },

  // Pagination
  pagination: {
    first: 'Go to first page',
    previous: 'Go to previous page',
    next: 'Go to next page',
    last: 'Go to last page',
  },

  // Hints
  hints: {
    welcome: {
      title: 'Welcome to Heatmap Viewer',
      selectLanguage: 'Select your language',
      description: 'This tool allows you to visualize gameplay data as heatmaps. Access various features from the menu on the left.',
      tips: ['Drag to rotate camera, scroll to zoom', 'Access display settings and data analysis features from the left menu'],
    },
    menuHeatmap: {
      title: 'Heatmap Settings',
      description: 'Adjust heatmap display settings.',
      tips: ['Use display threshold to hide low-density cells', 'Use opacity slider to adjust heatmap transparency', 'Change color range with color scale'],
    },
    menuHotspot: {
      title: 'Hotspot',
      description: 'Display player concentration areas as hotspots.',
      tips: ['Adjust hotspot size with cell radius', 'Set how many top spots to display', 'Skip duplication to exclude nearby hotspots'],
    },
    menuEventlog: {
      title: 'Event Log',
      description: 'Display in-game events as markers on the map.',
      tips: ['Customize colors and icons for each event type', 'Use HVQL scripts for detailed filtering', 'Click markers to view detailed information'],
    },
    menuRoutecoach: {
      title: 'Route Coach',
      description: 'AI analyzes player movements and suggests improvement routes.',
      tips: ['Click generate to start AI analysis', 'Review improvement points per cluster', 'Suggested routes are displayed on the map'],
    },
    menuTimeline: {
      title: 'Replay',
      description: 'Replay player movement trajectories over time.',
      tips: ['Select a session to add players', 'Press play to animate movements', 'Display multiple players to compare'],
    },
    menuMap: {
      title: 'Map Settings',
      description: 'Manage 3D model and map display settings.',
      tips: ['Upload GLB/GLTF/OBJ format models', 'Adjust model position and rotation', 'Add waypoints as map landmarks'],
    },
    menuFieldObject: {
      title: 'Field Objects',
      description: 'Display in-game objects on the map.',
      tips: ['Toggle visibility by object type', 'Customize colors and icons', 'Use HVQL for filtering conditions'],
    },
    menuAggregation: {
      title: 'Aggregation',
      description: 'Aggregate session data to display statistics.',
      tips: ['Filter by platform or version', 'Calculate sum, average, max, min for numeric fields', 'Use query filter for detailed conditions'],
    },
    dontShowAgain: "Don't show again",
    gotIt: 'Got it',
  },

  // Menu names (display text)
  menus: {
    info: 'Info',
    general: 'Heatmap',
    map: 'Map',
    hotspot: 'Hotspot',
    eventlog: 'Event Log',
    fieldObject: 'Objects',
    timeline: 'Replay',
    routecoach: 'Route Coach',
    aggregation: 'Aggregation',
    more: 'More',
    eventDetail: 'Event Detail',
    aiSummary: 'AI Summary',
  },

  // Accessibility
  accessibility: {
    skipToMainContent: 'Skip to main content',
    mainNavigation: 'Main navigation',
    siteHeader: 'Site header',
    mainContent: 'Main content',
    closeDialog: 'Close dialog',
    loadingComplete: 'Loading complete',
    errorOccurred: 'An error occurred',
    openMenu: 'Open menu',
    heatmapCanvas: '3D heatmap visualization. Use mouse to rotate, scroll to zoom, drag to pan.',
    heatmapCanvas2D: '2D heatmap visualization. Scroll to zoom, drag to pan.',
    heatmapKeyboardShortcuts: 'Keyboard shortcuts: Arrow keys to move waypoints, Escape to deselect.',
    dataLoaded: 'Heatmap data loaded successfully',
    modeChanged: 'View mode changed to {mode}',
  },
};
