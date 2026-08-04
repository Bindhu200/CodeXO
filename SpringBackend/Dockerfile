FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN printf "%s\n" "Acquire::Retries \"5\";" "Acquire::http::Timeout \"30\";" "Acquire::https::Timeout \"30\";" > /etc/apt/apt.conf.d/80codexo-network

# Install toolchains
RUN apt-get update && apt-get install -y --no-install-recommends \
    time g++ gcc openjdk-21-jdk-headless python3 nodejs ca-certificates tini \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# SECURITY FIX: Create a dedicated non-root user for executing untrusted code
RUN useradd -m -s /bin/bash sandboxuser

# Create the shared workspace and give everyone read/write access (sticky bit)
RUN mkdir -p /tmp/codexo_submissions && chmod 1777 /tmp/codexo_submissions
WORKDIR /tmp/codexo_submissions

# SECURITY FIX: Drop to non-root user by default
USER sandboxuser

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["sleep", "infinity"]
