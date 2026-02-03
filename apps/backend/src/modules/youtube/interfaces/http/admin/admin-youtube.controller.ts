import { AdminGuard } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from "@nestjs/swagger";
import { AdminYoutubeService } from "./admin-youtube.service";
import {
  PlaylistSyncRequestDto,
  PlaylistVideosResponseDto,
  VideoDetailsRequestDto,
  VideoDetailsResponseDto,
} from "./dto";

@Controller("admin/youtube")
@ApiTags("Admin - YouTube")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminYoutubeController {
  constructor(private readonly adminYoutubeService: AdminYoutubeService) {}

  @Get("playlist/:playlistId")
  @ApiOkResponse({
    description: "Playlist video list (DB only)",
    type: PlaylistVideosResponseDto,
  })
  @ApiBadRequestResponse({ description: "Invalid playlist ID" })
  getPlaylistVideos(
    @Param("playlistId") playlistId: string
  ): Promise<PlaylistVideosResponseDto> {
    return this.adminYoutubeService.getPlaylistVideos(playlistId);
  }

  @Post("playlist/sync")
  @ApiCreatedResponse({
    description: "Sync playlist from YouTube API and save to DB",
    type: PlaylistVideosResponseDto,
  })
  @ApiBadRequestResponse({ description: "Invalid playlist ID" })
  syncPlaylist(
    @Body() dto: PlaylistSyncRequestDto
  ): Promise<PlaylistVideosResponseDto> {
    return this.adminYoutubeService.syncPlaylist(dto.playlistId);
  }

  @Post("videos/details")
  @ApiOkResponse({
    description: "Video details by IDs",
    type: VideoDetailsResponseDto,
  })
  @ApiBadRequestResponse({ description: "Invalid video IDs" })
  getVideoDetails(
    @Body() dto: VideoDetailsRequestDto
  ): Promise<VideoDetailsResponseDto> {
    return this.adminYoutubeService.getVideoDetails(dto.videoIds);
  }
}
