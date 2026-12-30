package telegram.files.repository;

import io.vertx.sqlclient.templates.RowMapper;

/**
 * Per-chat file aggregate used by the chat-list browsing view:
 * how many main files a chat has and the minithumbnail of its most recent file.
 */
public record ChatFileOverview(long chatId, long fileCount, String lastThumbnail) {

    public static final RowMapper<ChatFileOverview> ROW_MAPPER = row -> new ChatFileOverview(
            row.getLong("chat_id"),
            row.getLong("file_count"),
            row.getString("last_thumbnail")
    );
}
