package types

import "encoding/json"

type UploadedImage struct {
	StatusCode int     `json:"status_code"`
	Success    Success `json:"success"`
	Image      Image   `json:"image"`
	StatusTxt  string  `json:"status_txt"`
}

type Success struct {
	Message string `json:"message"`
	Code    int    `json:"code"`
}

type Image struct {
	Name               string      `json:"name"`
	Extension          string      `json:"extension"`
	Width              int         `json:"width"`
	Height             int         `json:"height"`
	Size               int         `json:"size"`
	Time               int64       `json:"time"`
	Expiration         int         `json:"expiration"`
	Likes              int         `json:"likes"`
	Description        *string     `json:"description"`
	OriginalFilename   string      `json:"original_filename"`
	IsAnimated         int         `json:"is_animated"`
	NSFW               int         `json:"nsfw"`
	IDEncoded          string      `json:"id_encoded"`
	SizeFormatted      string      `json:"size_formatted"`
	Filename           string      `json:"filename"`
	URL                string      `json:"url"`
	URLShort           string      `json:"url_short"`
	URLSeo             string      `json:"url_seo"`
	URLViewer          string      `json:"url_viewer"`
	URLViewerPreview   string      `json:"url_viewer_preview"`
	URLViewerThumb     string      `json:"url_viewer_thumb"`
	ImageDetails       Details     `json:"image"`
	Thumb              Details     `json:"thumb"`
	Medium             Details     `json:"medium"`
	DisplayURL         string      `json:"display_url"`
	DisplayWidth       json.Number `json:"display_width"`
	DisplayHeight      json.Number `json:"display_height"`
	ViewsLabel         string      `json:"views_label"`
	LikesLabel         string      `json:"likes_label"`
	HowLongAgo         string      `json:"how_long_ago"`
	DateFixedPeer      string      `json:"date_fixed_peer"`
	Title              string      `json:"title"`
	TitleTruncated     string      `json:"title_truncated"`
	TitleTruncatedHTML string      `json:"title_truncated_html"`
	IsUseLoader        bool        `json:"is_use_loader"`
}

type Details struct {
	Filename  string `json:"filename"`
	Name      string `json:"name"`
	Mime      string `json:"mime"`
	Extension string `json:"extension"`
	URL       string `json:"url"`
	Size      int    `json:"size,omitempty"`
}
