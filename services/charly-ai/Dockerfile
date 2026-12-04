FROM olivia-v3-olivia-v3
WORKDIR /app
COPY core/app/ app/
COPY gateway.py app/charly_gateway.py
COPY knowledge_runtime.py knowledge_protocol.py app/
COPY knowledge/ knowledge/
ENV CHAT_SYSTEM_INSTRUCTIONS_FILE=/app/knowledge/system.txt PYTHONDONTWRITEBYTECODE=1 TZ=America/Mexico_City
EXPOSE 8093
CMD ["uvicorn","app.charly_gateway:app","--host","0.0.0.0","--port","8093","--workers","1","--no-access-log"]
