require 'feedjira'
require 'open-uri'
require 'openssl'
require 'jekyll'

module ExternalPosts
  class ExternalPostsGenerator < Jekyll::Generator
    safe true
    priority :high

    def fetch_rss_feed(url)
      # Try using URI.open first
      begin
        URI.open(url, 
          'User-Agent' => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          read_timeout: 30,
          ssl_verify_mode: OpenSSL::SSL::VERIFY_PEER
        ) { |f| f.read }
      rescue => e
        p "URI.open failed: #{e.message}, trying curl as fallback..."
        # Fallback to curl if URI.open fails
        begin
          result = `curl -s -L --max-time 30 -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" "#{url}"`
          if $?.success? && !result.empty?
            # Force UTF-8 encoding to handle special characters
            result = result.force_encoding('UTF-8').encode('UTF-8', invalid: :replace, undef: :replace).strip
            p "Successfully fetched feed using curl (#{result.length} bytes)"
            result
          else
            p "Curl failed or returned empty: exit code #{$?.exitstatus}"
            nil
          end
        rescue => curl_error
          p "Curl fallback also failed: #{curl_error.message}"
          nil
        end
      end
    end

    def generate(site)
      if site.config['external_sources'] != nil
        site.config['external_sources'].each do |src|
          begin
            p "Fetching external posts from #{src['name']}:"
            xml = fetch_rss_feed(src['rss_url'])
            
            if xml && !xml.empty?
              feed = Feedjira.parse(xml)
              
              if feed && feed.entries
                feed.entries.each do |e|
                  p "...fetching #{e.url}"
                  slug = e.title.downcase.strip.gsub(' ', '-').gsub(/[^\w-]/, '')
                  path = site.in_source_dir("_posts/#{slug}.md")
                  doc = Jekyll::Document.new(
                    path, { :site => site, :collection => site.collections['posts'] }
                  )
                  doc.data['external_source'] = src['name'];
                  doc.data['feed_content'] = e.content;
                  doc.data['title'] = "#{e.title}";
                  doc.data['description'] = e.summary;
                  doc.data['date'] = e.published;
                  doc.data['redirect'] = e.url;
                  site.collections['posts'].docs << doc
                end
              else
                p "Warning: Could not parse feed from #{src['name']}"
              end
            else
              p "Warning: Failed to fetch external posts from #{src['name']}: Could not retrieve feed"
            end
          rescue StandardError => e
            p "Warning: Could not fetch external posts from #{src['name']}: #{e.message}"
            p "Continuing with site generation..."
          end
        end
      end
    end
  end

end
