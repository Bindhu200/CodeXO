FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN printf "%s\n" "Acquire::Retries \"5\";" "Acquire::http::Timeout \"30\";" "Acquire::https::Timeout \"30\";" > /etc/apt/apt.conf.d/80codexo-network
RUN apt-get update && apt-get install -y --no-install-recommends time g++ gcc openjdk-21-jdk-headless python3 nodejs ca-certificates tini && apt-get clean && rm -rf /var/lib/apt/lists/*
RUN mkdir -p /tmp/codexo_submissions && chmod 1777 /tmp/codexo_submissions
WORKDIR /tmp/codexo_submissions
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["sleep", "infinity"]
