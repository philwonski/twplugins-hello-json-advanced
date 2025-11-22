const AIRTABLE_API_BASE_URL = "https://api.airtable.com/v0";

const buildUrl = (baseId, tableId, offset) => {
    const encodedTableId = encodeURIComponent(tableId);
    const baseUrl = `${AIRTABLE_API_BASE_URL}/${baseId}/${encodedTableId}`;
    if (!offset) {
        return baseUrl;
    }
    const search = new URLSearchParams({ offset });
    return `${baseUrl}?${search.toString()}`;
};

const fetchPage = async (url, apiKey) => {
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(`Airtable request failed (${response.status}): ${message}`);
    }

    return response.json();
};

const fetchAirtableTable = async (baseId, tableId, apiKey) => {
    if (!apiKey) {
        throw new Error("Airtable API key is required");
    }

    let offset;
    const records = [];

    do {
        const pageUrl = buildUrl(baseId, tableId, offset);
        const payload = await fetchPage(pageUrl, apiKey);
        if (Array.isArray(payload.records)) {
            records.push(...payload.records);
        }
        offset = payload.offset;
    } while (offset);

    return { records };
};

module.exports = fetchAirtableTable;
