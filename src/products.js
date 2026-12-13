// What we track on endoflife.date, and the names each product goes by in a repo.
// dateField: which endoflife.date column means "stop using this". The default is eol.
export const PRODUCTS = {
  nodejs: { label: 'Node.js', category: 'Runtime', images: ['node'] },
  python: { label: 'Python', category: 'Runtime', images: ['python'] },
  ruby: { label: 'Ruby', category: 'Runtime', images: ['ruby'] },
  php: { label: 'PHP', category: 'Runtime', images: ['php'], composer: 'php' },
  go: { label: 'Go', category: 'Runtime', images: ['golang'] },
  dotnet: {
    label: '.NET', category: 'Runtime',
    images: ['mcr.microsoft.com/dotnet/sdk', 'mcr.microsoft.com/dotnet/aspnet', 'mcr.microsoft.com/dotnet/runtime'],
  },
  'eclipse-temurin': { label: 'Java (Temurin)', category: 'Runtime', images: ['eclipse-temurin'] },
  'aws-lambda': { label: 'AWS Lambda', category: 'Runtime', dateField: 'support' },

  postgresql: { label: 'PostgreSQL', category: 'Database', images: ['postgres', 'postgis/postgis', 'bitnami/postgresql'] },
  mysql: { label: 'MySQL', category: 'Database', images: ['mysql'] },
  mariadb: { label: 'MariaDB', category: 'Database', images: ['mariadb'] },
  redis: { label: 'Redis', category: 'Database', images: ['redis'] },
  mongodb: { label: 'MongoDB', category: 'Database', images: ['mongo'] },
  elasticsearch: { label: 'Elasticsearch', category: 'Database', images: ['elasticsearch', 'docker.elastic.co/elasticsearch/elasticsearch'] },
  rabbitmq: { label: 'RabbitMQ', category: 'Service', images: ['rabbitmq'] },
  nginx: { label: 'nginx', category: 'Service', images: ['nginx'] },

  ubuntu: { label: 'Ubuntu', category: 'Operating system', images: ['ubuntu'] },
  debian: { label: 'Debian', category: 'Operating system', images: ['debian'] },
  'alpine-linux': { label: 'Alpine Linux', category: 'Operating system', images: ['alpine'] },
  centos: { label: 'CentOS', category: 'Operating system', images: ['centos'] },

  nextjs: { label: 'Next.js', category: 'Framework', npm: 'next' },
  nuxt: { label: 'Nuxt', category: 'Framework', npm: 'nuxt' },
  vue: { label: 'Vue', category: 'Framework', npm: 'vue' },
  angular: { label: 'Angular', category: 'Framework', npm: '@angular/core' },
  electron: { label: 'Electron', category: 'Framework', npm: 'electron' },
  django: { label: 'Django', category: 'Framework', pypi: 'django' },
  rails: { label: 'Ruby on Rails', category: 'Framework', gem: 'rails' },
  laravel: { label: 'Laravel', category: 'Framework', composer: 'laravel/framework' },
};
